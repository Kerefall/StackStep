package main

import "fmt"

type AgeError struct{ Age int }

func (e *AgeError) Error() string { return fmt.Sprint("неверный возраст: ", e.Age) }

func validate(age int) error {
	var err *AgeError
	if age < 0 || age > 150 {
		err = &AgeError{Age: age}
	}
	return err
}
