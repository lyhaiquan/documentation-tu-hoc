package iam

import (
	"net/http"

	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/contracts"
	"github.com/lyhaiquan/documentation-tu-hoc/ouroboros/cloud/httpx"
)

// Handler gắn các route HTTP của IAM. Viết sẵn: chỉ đọc JSON, gọi Service, ghi JSON.
func (s *Service) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /v1/signup", func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Email, Password string }
		if err := httpx.ReadJSON(r, &in); err != nil {
			httpx.WriteError(w, err)
			return
		}
		u, err := s.Signup(r.Context(), in.Email, in.Password)
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusCreated, map[string]string{"id": u.ID, "email": u.Email})
	})
	mux.HandleFunc("POST /v1/login", func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Email, Password string }
		if err := httpx.ReadJSON(r, &in); err != nil {
			httpx.WriteError(w, err)
			return
		}
		tok, err := s.Login(r.Context(), in.Email, in.Password)
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusOK, map[string]string{"token": tok})
	})
	mux.HandleFunc("POST /v1/projects", func(w http.ResponseWriter, r *http.Request) {
		var in struct{ Name string }
		if err := httpx.ReadJSON(r, &in); err != nil {
			httpx.WriteError(w, err)
			return
		}
		p, _ := contracts.PrincipalFrom(r.Context())
		pr, err := s.CreateProject(r.Context(), p, in.Name)
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusCreated, pr)
	})
	mux.HandleFunc("POST /v1/keys", func(w http.ResponseWriter, r *http.Request) {
		p, _ := contracts.PrincipalFrom(r.Context())
		plain, k, err := s.CreateAPIKey(r.Context(), p)
		if err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusCreated, map[string]string{"id": k.ID, "key": plain})
	})
	return mux
}
