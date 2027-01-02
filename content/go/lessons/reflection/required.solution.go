package main

import "reflect"

func missing(v any) []string {
	val := reflect.ValueOf(v)
	if val.Kind() == reflect.Pointer {
		val = val.Elem()
	}
	if val.Kind() != reflect.Struct {
		return nil
	}
	var out []string
	t := val.Type()
	for i := range t.NumField() {
		f := t.Field(i)
		if f.Tag.Get("required") == "true" && val.Field(i).IsZero() {
			out = append(out, f.Name)
		}
	}
	return out
}
