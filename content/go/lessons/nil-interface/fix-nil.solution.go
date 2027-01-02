package main

import "fmt"

type AgeError struct{ Age int }

func (e *AgeError) Error() string { return fmt.Sprint("неверный возраст: ", e.Age) }

func validate(age int) error {
	if age < 0 || age > 150 {
		return &AgeError{Age: age}
	}
	return nil
}
