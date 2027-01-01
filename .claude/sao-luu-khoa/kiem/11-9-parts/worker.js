    let last = null;
    const S = (slots, rps, ms) => ({ slots, rps, ms });
    const C = (from, to, timeout, tries = 1, more = {}) => ({ from, to, timeout, tries, ...more });
    const G = (services, calls = []) => ({ services, calls });
    const copy = x => JSON.parse(JSON.stringify(x));
    function makeEnv(code) {
      const api = load(code, ["simulate", "recover", "bestCut"]);
      return {
        sim(g, fault = {}) { const r = api.simulate(copy(g), { ...fault }); ok(r && Array.isArray(r.down) && Array.isArray(r.err) && Array.isArray(r.ok), "simulate() phải trả về { down, err, ok }"); last = r; return r; },
        rec(g, down) { const r = api.recover(copy(g), [...down]); ok(Array.isArray(r), "recover() phải trả về một mảng tên"); last = r; return r; },
        cut(g, fault) { const r = api.bestCut(copy(g), { ...fault }); last = r; return r; },
      };
    }
    const eq = (got, want, what) => ok(JSON.stringify(got) === JSON.stringify(want), what + ": nhận " + JSON.stringify(got) + ", phải là " + JSON.stringify(want));
    // want: [[tên, giây, do ai]] theo đúng thứ tự sập
    const downs = (r, want, what) => {
      eq(r.down.map(d => d.name), want.map(w => w[0]), what + " · thứ tự sập");
      want.forEach(([n, at, via], i) => { ok(Math.abs(r.down[i].at - at) < 0.01, what + " · " + n + " phải sập ở giây " + at + ", nhận " + r.down[i].at); eq(r.down[i].via ?? null, via, what + " · " + n + " sập vì"); });
    };
    const sets = (r, err, good, what) => { eq([...r.err].sort(), err, what + " · err"); eq([...r.ok].sort(), good, what + " · ok"); };
    const lesson = () => G({ gateway: S(1000,500,5), home: S(100,150,20), search: S(100,100,30), cart: S(100,100,15), checkout: S(60,20,40),
        product: S(200,330,10), recommend: S(100,330,30), inventory: S(100,120,10), payment: S(50,20,100), user: S(200,520,5) },
      [C("gateway","user",10000), C("gateway","home",10000,1,{share:.3}), C("gateway","search",10000,1,{share:.2}), C("gateway","cart",10000,1,{share:.16}), C("gateway","checkout",10000,1,{share:.04}),
       C("home","product",2000,3), C("search","product",2000,3), C("cart","product",2000,3,{share:.8}), C("cart","inventory",2000,3,{optional:true}),
       C("checkout","cart",3000,2), C("checkout","inventory",2000,3), C("checkout","payment",3000), C("checkout","user",2000,3),
       C("product","recommend",5000,1,{optional:true})]);
    const two = (aRps, bMs, edge = {}) => G({ a: S(100, aRps, 100), b: S(1000, 10, bMs) }, [C("a", "b", 2000, 1, edge)]);
    const loop = (extra = {}) => G({ p: S(100, 100, 10), q: S(100, 100, 30) }, [C("p", "q", 5000), C("q", "p", 2000, 3, { share: 0.2, ...extra })]);
    const TESTS = [
      { name: "Chờ là giữ chỗ", desc: "a có 100 chỗ, 100 request/giây, gọi b. b chậm 1,5 giây thì a giữ 160 request cùng lúc và cạn sau 1 giây.",
        run(e) { let r = e.sim(two(100, 20), {}); downs(r, [], "bình thường"); sets(r, [], ["a", "b"], "bình thường"); r = e.sim(two(100, 20), { b: 1500 }); downs(r, [["a", 1, null]], "b chậm mà chưa quá timeout"); sets(r, [], ["b"], "b chậm"); const deep = G({ a: S(100, 100, 10), b: S(1000, 10, 10), c: S(1000, 10, 10), d: S(1000, 10, 10) }, [C("a", "b", 5000), C("b", "c", 5000), C("c", "d", 5000)]); downs(e.sim(deep, { d: 1500 }), [["a", 1, null]], "chậm lan qua ba tầng"); } },
      { name: "Đúng biên", desc: "Đúng bằng số chỗ thì chưa cạn. Độ trễ đúng bằng timeout thì chưa hết giờ.",
        run(e) { downs(e.sim(two(100, 20), { b: 900 }), [], "giữ đúng 100 chỗ"); downs(e.sim(two(100, 20), { b: 901 }), [["a", 1, null]], "giữ 100,1 chỗ"); const r = e.sim(two(10, 20), { b: 2000 }); sets(r, [], ["a", "b"], "trễ đúng bằng timeout"); const r2 = e.sim(two(10, 20), { b: 2001 }); sets(r2, ["a"], ["b"], "trễ quá timeout"); downs(e.sim(G({ a: S(100, 40, 100), b: S(1000, 10, 20) }, [C("a", "b", 2000, 3)]), { b: 2000 }), [], "đúng bằng timeout thì không thử lại"); } },
      { name: "Thử lại và tỉ lệ gọi", desc: "Hết giờ thì chờ timeout × số lần thử. Chỉ một phần request đi qua cạnh thì chỉ tính phần đó.",
        run(e) { const g = (share, tries) => G({ a: S(100, 100, 100), b: S(1000, 10, 20) }, [C("a", "b", 400, tries, { share })]); downs(e.sim(g(1, 2), { b: 9000 }), [], "2 lần × 400 ms"); downs(e.sim(g(1, 3), { b: 9000 }), [["a", 1, "b"]], "3 lần × 400 ms"); downs(e.sim(g(0.5, 4), { b: 9000 }), [], "nửa số request, 4 lần"); downs(e.sim(g(0.5, 5), { b: 9000 }), [["a", 1, "b"]], "nửa số request, 5 lần"); } },
      { name: "Cộng dồn nhiều phụ thuộc", desc: "Hai lời gọi nối tiếp, mỗi cái một mình chưa đủ làm cạn. Gộp lại thì cạn, và thủ phạm là cạnh chờ lâu hơn.",
        run(e) { const g = G({ a: S(100, 100, 100), b: S(1000, 10, 20), c: S(1000, 10, 20) }, [C("a", "b", 500), C("a", "c", 600)]); downs(e.sim(g, { b: 9000 }), [], "chỉ b"); downs(e.sim(g, { c: 9000 }), [], "chỉ c"); downs(e.sim(g, { b: 9000, c: 9000 }), [["a", 1, "c"]], "cả hai"); } },
      { name: "Sập lúc nào, không phải cách mấy chặng", desc: "a gọi thẳng chỗ chậm nhưng nhiều chỗ nên sập sau. Đường dài qua b, c sập trước.",
        run(e) { const g = G({ a: S(500, 100, 10), b: S(40, 100, 10), c: S(20, 100, 10), f: S(10, 100, 10) }, [C("a", "f", 8000), C("b", "c", 3000), C("c", "f", 3000)]); downs(e.sim(g, { f: 60000 }), [["f", 0.1, null], ["c", 0.3, "f"], ["b", 0.7, "c"], ["a", 5.1, "f"]], "kết quả"); } },
      { name: "Mềm vẫn giữ chỗ", desc: "Phụ thuộc mềm chờ 5 giây vẫn làm cạn pool. Timeout ngắn mà cạnh cứng thì hết cạn nhưng trả lỗi lên trên. Phải đủ cả hai.",
        run(e) { const g = (timeout, soft) => G({ top: S(100, 10, 10), a: S(100, 100, 10), b: S(1000, 10, 20) }, [C("top", "a", 30000), C("a", "b", timeout, 1, { soft })]); downs(e.sim(g(5000, true), { b: 9000 }), [["a", 1, "b"], ["top", 11, "a"]], "mềm, chờ 5 s"); let r = e.sim(g(200, false), { b: 9000 }); downs(r, [], "cứng, chờ 200 ms"); sets(r, ["a", "top"], ["b"], "cứng, chờ 200 ms"); r = e.sim(g(200, true), { b: 9000 }); sets(r, [], ["a", "b", "top"], "mềm, chờ 200 ms"); r = e.sim(G({ a: S(100, 10, 10), b: S(100, 10, 10), c: S(100, 10, 10) }, [C("a", "b", 500, 1, { soft: true }), C("b", "c", 200)]), { c: 900 }); sets(r, ["b"], ["a", "c"], "cạnh mềm chặn lỗi của b"); } },
      { name: "Breaker", desc: "Cạnh có breaker tới chỗ chậm hoặc đang lỗi thì không chờ. Cạnh cứng vẫn báo lỗi. Tới chỗ khỏe thì breaker không đổi gì.",
        run(e) { let r = e.sim(two(100, 20, { breaker: true }), { b: 9000 }); downs(r, [], "breaker"); sets(r, ["a"], ["b"], "breaker, cạnh cứng"); r = e.sim(two(100, 20, { breaker: true, soft: true }), { b: 9000 }); sets(r, [], ["a", "b"], "breaker, cạnh mềm"); downs(e.sim(two(100, 1500, { breaker: true }), {}), [["a", 1, null]], "b chậm nhưng chưa quá timeout: breaker chưa mở"); const g = br => G({ a: S(100, 100, 100), b: S(100, 10, 950), c: S(100, 10, 9000) }, [C("a", "b", 2000, 1, { breaker: br }), C("b", "c", 100)]); downs(e.sim(g(false)), [["a", 1, null]], "b trả lỗi sau 1,05 s"); downs(e.sim(g(true)), [], "breaker tới bên đang lỗi"); } },
      { name: "Vòng phụ thuộc", desc: "p gọi q, q gọi ngược p cho 20% request. Khỏe thì không sao; q chậm thì cả hai cạn.",
        run(e) { let r = e.sim(loop()); downs(r, [], "khỏe"); sets(r, [], ["p", "q"], "khỏe"); r = e.sim(loop(), { q: 8000 }); eq(r.down.map(d => d.name).sort(), ["p", "q"], "q chậm: ai sập"); } },
      { name: "Hết nguyên nhân vẫn kẹt", desc: "recover: chuỗi thẳng tự gỡ từ dưới lên, kể cả khi danh sách đưa vào lộn thứ tự. Vòng p ↔ q thì kẹt tới khi có breaker.",
        run(e) { const chain = G({ a: S(100, 100, 10), b: S(100, 100, 10), c: S(100, 100, 10) }, [C("a", "b", 2000), C("b", "c", 2000)]); eq(e.rec(chain, ["a", "b", "c"]), [], "chuỗi thẳng"); eq(e.rec(loop(), ["q", "p"]), ["p", "q"], "vòng"); eq(e.rec(loop({ breaker: true }), ["p", "q"]), [], "vòng có breaker"); eq(e.rec(G({ x: S(1, 100, 50), y: S(100, 1, 5) }), ["y", "x"]), ["x"], "x tự nó đã quá sức"); eq(e.rec(chain, []), [], "không ai sập"); } },
      { name: "Cắt cạnh nào", desc: "Chỉ thử cạnh optional (nghiệp vụ cho bỏ). Chọn cạnh cho nhiều dịch vụ ok nhất, rồi ít sập nhất, hòa thì theo tên.",
        run(e) {
          const s = () => S(100, 100, 10), o = { optional: true };
          const g = G({ a: s(), b: s(), c: s(), top: s(), x: S(1000, 10, 10) }, [C("b", "x", 5000, 1, o), C("a", "x", 5000, 1, o), C("top", "a", 30000), C("c", "x", 5000)]);
          eq(e.cut(g, { x: 9000 }), { from: "a", to: "x" }, "cứu a thì cứu luôn top");
          eq(e.cut(G(g.services, [...g.calls].reverse()), { x: 9000 }), { from: "a", to: "x" }, "đảo thứ tự cạnh");
          eq(e.cut(G({ a: s(), b: s(), x: S(1000, 10, 10) }, [C("b", "x", 5000, 1, o), C("a", "x", 5000, 1, o)]), { x: 9000 }), { from: "a", to: "x" }, "hòa điểm");
          eq(e.cut(G({ a: s(), x: S(1000, 10, 10), z: S(1000, 10, 10) }, [C("a", "x", 5000, 1, o), C("a", "z", 100)]), { x: 9000, z: 500 }), { from: "a", to: "x" }, "không ok thêm nhưng bớt một chỗ sập");
          eq(e.cut(G({ a: s(), b: s(), t1: s(), t2: s(), x: S(1000, 10, 10), z: S(1000, 10, 10) }, [C("a", "x", 5000, 1, o), C("b", "x", 5000, 1, o), C("b", "z", 100), C("t1", "b", 30000), C("t2", "b", 30000)]), { x: 9000, z: 500 }), { from: "a", to: "x" }, "nhiều ok quan trọng hơn ít sập, và cắt phải kèm câu trả lời dự phòng");
          eq(e.cut(G({ a: s(), x: S(1000, 10, 10) }, [C("a", "x", 5000)]), { x: 9000 }), null, "không có cạnh optional");
          eq(e.cut(g, {}), null, "không sự cố thì không cần cắt");
        } },
      { name: "Đồ thị mười dịch vụ", desc: "Đúng đồ thị của bài: gợi ý chậm 8 giây, bảy dịch vụ cạn theo thứ tự; đảo thứ tự khai báo vẫn ra như vậy.",
        run(e) {
          const g = lesson(), want = [["recommend", 0.3, null], ["home", 0.67, "product"], ["product", 0.91, "recommend"], ["cart", 1.91, "product"], ["search", 1.91, "product"], ["gateway", 2.67, "home"], ["checkout", 4.91, "cart"]];
          const r = e.sim(g, { recommend: 8000 }); downs(r, want, "kết quả"); sets(r, [], ["inventory", "payment", "user"], "kết quả");
          const rev = G(Object.fromEntries(Object.entries(g.services).reverse()), [...g.calls].reverse()); downs(e.sim(rev, { recommend: 8000 }), want, "khai báo đảo");
          eq(e.cut(g, { recommend: 8000 }), { from: "product", to: "recommend" }, "cạnh đáng cắt");
          eq(e.rec(g, want.map(w => w[0])), [], "không có vòng: tự gỡ được");
          g.calls.push(C("recommend", "product", 2000, 3, { share: 0.2 }));
          eq(e.rec(g, want.map(w => w[0])), ["cart", "checkout", "gateway", "home", "product", "recommend", "search"], "thêm cạnh recommend → product");
        } },
      { name: "Đồ thị rỗng", desc: "Không dịch vụ, hoặc một dịch vụ không gọi ai.",
        run(e) { const r = e.sim(G({})); downs(r, [], "rỗng"); sets(r, [], [], "rỗng"); eq(e.cut(G({}), {}), null, "rỗng"); eq(e.rec(G({}), []), [], "rỗng"); downs(e.sim(G({ a: S(10, 100, 10) }), { a: 200 }), [["a", 0.1, null]], "một mình"); } },
    ];
    function metaOf() { return last ? JSON.stringify(last).slice(0, 220) : ""; }
