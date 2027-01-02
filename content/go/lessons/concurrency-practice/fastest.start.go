package main

import "context"

type Source func(ctx context.Context) (string, error)

func first(ctx context.Context, sources []Source) (string, error) {
	for _, s := range sources {
		if v, err := s(ctx); err == nil {
			return v, nil
		}
	}
	return "", nil
}
