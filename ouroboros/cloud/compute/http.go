package compute

import (
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/httpx"
)

// Handler gắn route HTTP. Viết sẵn.
func (s *Service) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /v1/instances", func(w http.ResponseWriter, r *http.Request) {
		var req CreateRequest
		if err := httpx.ReadJSON(r, &req); err != nil {
			httpx.WriteError(w, err)
			return
		}
		req.IdempotencyKey = r.Header.Get("Idempotency-Key")
		p, _ := contracts.PrincipalFrom(r.Context())
		in, err := s.CreateInstance(r.Context(), p, req)
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusAccepted, in)
	})
	mux.HandleFunc("GET /v1/instances/{id}", func(w http.ResponseWriter, r *http.Request) {
		p, _ := contracts.PrincipalFrom(r.Context())
		in, err := s.GetInstance(r.Context(), p, r.PathValue("id"))
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusOK, in)
	})
	mux.HandleFunc("DELETE /v1/instances/{id}", func(w http.ResponseWriter, r *http.Request) {
		p, _ := contracts.PrincipalFrom(r.Context())
		if err := s.DeleteInstance(r.Context(), p, r.PathValue("id")); err != nil {
			httpx.WriteError(w, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
	return mux
}
