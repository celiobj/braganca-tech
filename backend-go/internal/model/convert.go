package model

import (
	"github.com/jackc/pgx/v5/pgtype"
)

func Text(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}

func TextPtr(value pgtype.Text) *string {
	if !value.Valid {
		return nil
	}
	return &value.String
}

func DatePtr(value pgtype.Date) *string {
	if !value.Valid {
		return nil
	}
	return ptr(value.Time.Format("2006-01-02"))
}

func ptr[T any](value T) *T {
	return &value
}

func ParseDate(value *string) pgtype.Date {
	if value == nil || *value == "" {
		return pgtype.Date{}
	}
	var date pgtype.Date
	_ = date.Scan(*value)
	return date
}
