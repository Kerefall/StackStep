package main

import (
	"context"
	"errors"
)

type Source func(ctx context.Context) (string, error)

func first(ctx context.Context, sources []Source) (string, error) {
	if len(sources) == 0 {
		return "", errors.New("нет источников")
	}
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()

	type answer struct {
		value string
		err   error
	}
	ch := make(chan answer, len(sources))
	for _, s := range sources {
		go func() {
			v, err := s(ctx)
			ch <- answer{v, err}
		}()
	}

	var errs []error
	for range sources {
		a := <-ch
		if a.err == nil {
			return a.value, nil
		}
		errs = append(errs, a.err)
	}
	return "", errors.Join(errs...)
}
