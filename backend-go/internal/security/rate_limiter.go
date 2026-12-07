package security

import (
	"sync"
	"time"
)

type RatePolicy struct {
	Limit  int
	Window time.Duration
}

type RateLimiter struct {
	mu       sync.Mutex
	windows  map[string][]time.Time
	maxKeys  int
	policies map[string]RatePolicy
}

func NewRateLimiter(maxKeys int) *RateLimiter {
	return &RateLimiter{
		maxKeys: maxKeys,
		windows: make(map[string][]time.Time),
		policies: map[string]RatePolicy{
			"/api/auth/login":      {Limit: 10, Window: time.Minute},
			"/api/public/contacts": {Limit: 5, Window: 10 * time.Minute},
		},
	}
}

func (r *RateLimiter) Allow(clientIP, path string) (bool, time.Duration) {
	policy, ok := r.policies[path]
	if !ok {
		return true, 0
	}
	key := clientIP + "|" + path
	now := time.Now()
	r.mu.Lock()
	defer r.mu.Unlock()
	if len(r.windows) >= r.maxKeys {
		r.cleanup(now)
		if len(r.windows) >= r.maxKeys {
			return false, time.Minute
		}
	}
	timestamps := r.windows[key]
	filtered := timestamps[:0]
	for _, timestamp := range timestamps {
		if now.Sub(timestamp) < policy.Window {
			filtered = append(filtered, timestamp)
		}
	}
	if len(filtered) >= policy.Limit {
		r.windows[key] = filtered
		retry := policy.Window - now.Sub(filtered[0])
		if retry < time.Second {
			retry = time.Second
		}
		return false, retry
	}
	filtered = append(filtered, now)
	r.windows[key] = filtered
	return true, 0
}

func (r *RateLimiter) cleanup(now time.Time) {
	for key, timestamps := range r.windows {
		path := ""
		for index := len(key) - 1; index >= 0; index-- {
			if key[index] == '|' {
				path = key[index+1:]
				break
			}
		}
		policy, ok := r.policies[path]
		if !ok {
			delete(r.windows, key)
			continue
		}
		filtered := timestamps[:0]
		for _, timestamp := range timestamps {
			if now.Sub(timestamp) < policy.Window {
				filtered = append(filtered, timestamp)
			}
		}
		if len(filtered) == 0 {
			delete(r.windows, key)
		} else {
			r.windows[key] = filtered
		}
	}
}
