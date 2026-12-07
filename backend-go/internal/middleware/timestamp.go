package middleware

import "time"

func zapNow() time.Time {
	return time.Now().UTC()
}
