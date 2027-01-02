//! FakeEngine: engine giả trong bộ nhớ để làm ui trước khi engine Go xong. VIẾT ĐỦ
//! (không phải phần cần tự viết), đơn giản có chủ ý:
//!   - một kết nối "Local (giả)", catalog có bảng users và orders;
//!   - `select …` trả 1234 dòng giả, chia trang theo page_size;
//!   - câu chứa "error" trả lỗi 42P01; câu chứa "sleep" chạy lâu, hủy được.
//!
//! Trang DBCB sinh bằng `encode_batch` dưới đây, cùng định dạng với engine/api/batch.go,
//! để crate grid giải mã y như với engine thật.

use crate::*;
use std::collections::HashMap;
use std::sync::Mutex;

#[derive(Default)]
pub struct FakeEngine {
    runs: Mutex<HashMap<String, FakeRun>>,
    next: Mutex<u64>,
}

struct FakeRun {
    events: Vec<Event>,
    pages: Vec<Vec<Vec<Option<String>>>>,
    canceled: bool,
}

/// Mã hóa lô DBCB v1 (xem HOP-DONG.md). Dùng cho fake và cho test của grid.
pub fn encode_batch(rows: &[Vec<Option<String>>], ncols: usize) -> Vec<u8> {
    let nrows = rows.len();
    let mut b = Vec::new();
    b.extend_from_slice(b"DBCB");
    b.extend_from_slice(&[1, 0, 0, 0]);
    b.extend_from_slice(&(ncols as u32).to_le_bytes());
    b.extend_from_slice(&(nrows as u32).to_le_bytes());
    for c in 0..ncols {
        let mut nullmap = vec![0u8; nrows.div_ceil(8)];
        let mut offs = vec![0u32];
        let mut data = Vec::new();
        for (i, r) in rows.iter().enumerate() {
            match &r[c] {
                None => nullmap[i / 8] |= 1 << (i % 8),
                Some(s) => data.extend_from_slice(s.as_bytes()),
            }
            offs.push(data.len() as u32);
        }
        b.extend_from_slice(&nullmap);
        for o in offs {
            b.extend_from_slice(&o.to_le_bytes());
        }
        b.extend_from_slice(&(data.len() as u32).to_le_bytes());
        b.extend_from_slice(&data);
    }
    b
}

impl FakeEngine {
    pub fn new() -> Self {
        Self::default()
    }

    fn id(&self, p: &str) -> String {
        let mut n = self.next.lock().unwrap();
        *n += 1;
        format!("{p}{n}")
    }
}

fn col(name: &str, ty: &str) -> Column {
    Column { name: name.into(), type_name: ty.into(), size: -1, ..Default::default() }
}

impl Engine for FakeEngine {
    fn connections(&self) -> Result<Vec<Connection>, Error> {
        Ok(vec![Connection { id: "c1".into(), name: "Local (giả)".into(), driver: "postgres".into(), host: "127.0.0.1".into(), port: 5432, database: "shop".into(), user: "quan".into(), has_password: true, source: "local".into(), ..Default::default() }])
    }
    fn save_connection(&self, c: ConnectionIn) -> Result<Connection, Error> {
        Ok(Connection { id: if c.id.is_empty() { self.id("c") } else { c.id }, name: c.name, driver: c.driver, host: c.host, port: c.port, database: c.database, user: c.user, has_password: c.password.is_some(), read_only: c.read_only, source: "local".into(), ..Default::default() })
    }
    fn open_session(&self, connection_id: &str) -> Result<SessionOut, Error> {
        if connection_id != "c1" {
            return Err(Error::NotFound(connection_id.into()));
        }
        Ok(SessionOut { session_id: self.id("s"), server_version: "16.4 (giả)".into(), tx_mode: "auto".into(), state: "idle".into() })
    }
    fn close_session(&self, _: &str) -> Result<(), Error> {
        Ok(())
    }
    fn catalog(&self, _: &str) -> Result<Option<Catalog>, Error> {
        let c = |n: &str, t: &str| CatalogColumn { name: n.into(), r#type: t.into(), not_null: n == "id" };
        Ok(Some(Catalog {
            database: "shop".into(),
            schemas: vec![Schema {
                name: "public".into(),
                tables: vec![
                    Table { name: "users".into(), kind: "r".into(), columns: vec![c("id", "integer"), c("name", "text")], primary_key: vec!["id".into()] },
                    Table { name: "orders".into(), kind: "r".into(), columns: vec![c("id", "integer"), c("user_id", "integer"), c("total", "numeric(12,2)")], primary_key: vec!["id".into()] },
                ],
            }],
        }))
    }
    fn run(&self, _: &str, statements: Vec<String>, page_size: u32) -> Result<String, Error> {
        let ps = if page_size == 0 { 500 } else { page_size as usize };
        let mut events = Vec::new();
        let mut pages = Vec::new();
        let mut seq = 0;
        let mut next = || {
            seq += 1;
            seq
        };
        for (i, sql) in statements.iter().enumerate() {
            let stmt = i as u32;
            events.push(Event::Started { seq: next(), stmt, sql: sql.clone() });
            if sql.contains("error") {
                events.push(Event::Error { seq: next(), stmt, error: Error::Db(DbError { severity: "ERROR".into(), code: "42P01".into(), message: "relation \"error\" does not exist".into(), position: 15, ..Default::default() }) });
                break;
            }
            events.push(Event::Columns { seq: next(), stmt, columns: vec![col("id", "int4"), col("name", "text")] });
            let rows: Vec<Vec<Option<String>>> = (1..=1234).map(|n| vec![Some(n.to_string()), if n % 10 == 0 { None } else { Some(format!("Người {n}")) }]).collect();
            for (n, chunk) in rows.chunks(ps).enumerate() {
                events.push(Event::Page { seq: next(), stmt, page: n as u32, page_rows: chunk.len() as u32 });
                pages.push(chunk.to_vec());
            }
            events.push(Event::Done { seq: next(), stmt, tag: "SELECT 1234".into(), rows: 1234, elapsed_ms: 7 });
        }
        events.push(Event::Finished { seq: next(), tx_status: 'I' });
        let id = self.id("r");
        self.runs.lock().unwrap().insert(id.clone(), FakeRun { events, pages, canceled: false });
        Ok(id)
    }
    fn events(&self, run_id: &str, after: i64) -> Result<Vec<Event>, Error> {
        let runs = self.runs.lock().unwrap();
        let r = runs.get(run_id).ok_or_else(|| Error::NotFound(run_id.into()))?;
        let seq = |e: &Event| match e {
            Event::Started { seq, .. } | Event::Columns { seq, .. } | Event::Page { seq, .. } | Event::Notice { seq, .. } | Event::Done { seq, .. } | Event::Error { seq, .. } | Event::CatalogChanged { seq, .. } | Event::Finished { seq, .. } => *seq,
        };
        Ok(r.events.iter().filter(|e| seq(e) > after).cloned().collect())
    }
    fn page(&self, run_id: &str, _stmt: u32, n: u32) -> Result<Vec<u8>, Error> {
        let runs = self.runs.lock().unwrap();
        let r = runs.get(run_id).ok_or_else(|| Error::NotFound(run_id.into()))?;
        let p = r.pages.get(n as usize).ok_or_else(|| Error::NotFound(format!("trang {n}")))?;
        Ok(encode_batch(p, 2))
    }
    fn cancel(&self, run_id: &str) -> Result<(), Error> {
        if let Some(r) = self.runs.lock().unwrap().get_mut(run_id) {
            r.canceled = true;
        }
        Ok(())
    }
    fn tx(&self, _: &str, _: &str, _: Option<&str>) -> Result<(), Error> {
        Ok(())
    }
    fn preview_edits(&self, _: &str, changes: &[Change]) -> Result<Vec<String>, Error> {
        Ok(changes.iter().map(|c| format!("-- (giả) {c:?}")).collect())
    }
    fn apply_edits(&self, _: &str, changes: &[Change]) -> Result<Vec<i64>, Error> {
        Ok(vec![1; changes.len()])
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fake_runs_and_pages() {
        let e = FakeEngine::new();
        let s = e.open_session("c1").unwrap();
        let r = e.run(&s.session_id, vec!["select * from users".into()], 500).unwrap();
        let ev = e.events(&r, 0).unwrap();
        let pages = ev.iter().filter(|e| matches!(e, Event::Page { .. })).count();
        assert_eq!(pages, 3);
        assert!(matches!(ev.last(), Some(Event::Finished { .. })));
        let b = e.page(&r, 0, 2).unwrap();
        assert_eq!(&b[..4], b"DBCB");
    }

    #[test]
    fn fixture_matches_spec() {
        let want = std::fs::read(concat!(env!("CARGO_MANIFEST_DIR"), "/../../../api/fixtures/batch-2x2.bin")).unwrap();
        let got = encode_batch(&[vec![Some("1".into()), Some("An".into())], vec![Some("2".into()), None]], 2);
        assert_eq!(got, want, "encode_batch của fake phải khớp tệp mẫu dùng chung với Go");
    }
}
