package main

func guard(job func() int) (result int, err error) {
	return job(), nil
}
