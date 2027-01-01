package x
import ("context";"database/sql";"errors";"github.com/lib/pq")
type Store struct{db *sql.DB}
type Msg struct{}
type State struct{Step string; Seen []string}
var ErrConflict=errors.New("c")
func Handle(s State,m Msg)(State,[]string){return s,nil}
func load(c context.Context,t *sql.Tx,id int64)(State,int,error){return State{},0,nil}
var _ = pq.Array
func (s *Store) Apply(ctx context.Context, orderID int64, msg Msg) error {
    tx, err := s.db.BeginTx(ctx, nil)
    if err != nil {
        return err
    }
    defer tx.Rollback()

    st, version, err := load(ctx, tx, orderID)
    if err != nil {
        return err
    }
    next, actions := Handle(st, msg) // hàm thuần, như trong lab

    res, err := tx.ExecContext(ctx,
        `UPDATE orders SET step = $1, seen = $2, version = version + 1, updated_at = now()
         WHERE id = $3 AND version = $4`,
        next.Step, pq.Array(next.Seen), orderID, version)
    if err != nil {
        return err
    }
    if n, _ := res.RowsAffected(); n == 0 {
        return ErrConflict // tin khác vừa ghi trước: không ack, để broker giao lại
    }
    for _, a := range actions {
        if _, err := tx.ExecContext(ctx,
            `INSERT INTO outbox (order_id, action) VALUES ($1, $2)`, orderID, a); err != nil {
            return err
        }
    }
    return tx.Commit() // trạng thái và việc cần gửi cùng sống hoặc cùng chết
}
