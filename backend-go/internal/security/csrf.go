package security

import (
	"crypto/rand"
	"encoding/base64"
	"sync"
)

type CSRFStore struct {
	mu     sync.RWMutex
	tokens map[string]struct{}
}

func NewCSRFStore() *CSRFStore {
	return &CSRFStore{tokens: make(map[string]struct{})}
}

func (s *CSRFStore) Issue() (string, error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	token := base64.RawURLEncoding.EncodeToString(bytes)
	s.mu.Lock()
	s.tokens[token] = struct{}{}
	s.mu.Unlock()
	return token, nil
}

func (s *CSRFStore) Valid(token string) bool {
	if token == "" {
		return false
	}
	s.mu.RLock()
	_, ok := s.tokens[token]
	s.mu.RUnlock()
	return ok
}
