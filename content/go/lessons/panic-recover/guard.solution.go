package main

import "fmt"

func guard(job func() int) (result int, err error) {
	defer func() {
		if r := recover(); r != nil {
			result = 0
			err = fmt.Errorf("паника: %v", r)
		}
	}()
	return job(), nil
}
