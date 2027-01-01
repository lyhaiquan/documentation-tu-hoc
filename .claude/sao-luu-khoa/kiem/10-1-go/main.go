package main

import (
    "crypto/sha256"
    "encoding/json"
    "io"
    "log"
    "net/http"
    "os"
    "strconv"
    "sync"
    "time"
)

var names = []string{"user", "order", "price", "stock"}

type Part struct {
    Name string   `json:"name"`
    Rows []string `json:"rows"`
}

func env(k, def string) string {
    if v := os.Getenv(k); v != "" { return v }
    return def
}

var dbWait, _ = strconv.Atoi(env("DB_MS", "5"))
var work, _ = strconv.Atoi(env("WORK", "2000"))

// code nghiệp vụ: giống hệt nhau ở cả hai kiến trúc
func load(name string) Part {
    time.Sleep(time.Duration(dbWait) * time.Millisecond) // giả truy vấn database
    h := sha256.Sum256([]byte(name))
    for i := 0; i < work; i++ { h = sha256.Sum256(h[:]) } // lượng việc CPU cố định
    p := Part{Name: name}
    for i := 0; i < 20; i++ { p.Rows = append(p.Rows, name+"-"+strconv.Itoa(int(h[i]))) }
    return p
}

var client = &http.Client{Timeout: 2 * time.Second,
    Transport: &http.Transport{MaxIdleConnsPerHost: 200}} // mặc định là 2

func remote(name string) (p Part, err error) {
    url := os.Getenv("SVC_URL") // chỉ để chạy thử không có Docker
    if url == "" { url = "http://" + name + ":8080" }
    res, err := client.Get(url + "/part?name=" + name)
    if err != nil { return p, err }
    defer res.Body.Close()
    err = json.NewDecoder(res.Body).Decode(&p)
    io.Copy(io.Discard, res.Body) // đọc hết để kết nối được dùng lại
    return p, err
}

func main() {
    role := env("ROLE", "mono")
    get := func(n string) (Part, error) { return load(n), nil } // mono: gọi hàm
    if role == "page" { get = remote }                          // micro: gọi HTTP
    parallel := os.Getenv("PARALLEL") == "1"

    http.HandleFunc("/part", func(w http.ResponseWriter, r *http.Request) {
        json.NewEncoder(w).Encode(load(r.URL.Query().Get("name")))
    })
    http.HandleFunc("/page", func(w http.ResponseWriter, r *http.Request) {
        out := make([]Part, len(names))
        errs := make([]error, len(names))
        var wg sync.WaitGroup
        for i, n := range names {
            f := func() { out[i], errs[i] = get(n) }
            if !parallel { f(); continue }
            wg.Add(1)
            go func() { defer wg.Done(); f() }()
        }
        wg.Wait()
        for _, err := range errs {
            if err != nil { http.Error(w, err.Error(), 502); return }
        }
        json.NewEncoder(w).Encode(out)
    })
    log.Fatal(http.ListenAndServe(":"+env("PORT", "8080"), nil))
}
