package main

import "fmt"

type AgeError struct {
	Age int
}

func (e *AgeError) Error() string {
	return fmt.Sprintf("недопустимый возраст %d", e.Age)
}

func check(age int) error {
	if age < 0 {
		return &AgeError{Age: age}
	}
	return nil
}

func main() {
	var age int
	fmt.Scan(&age)
	if err := check(age); err != nil {
		fmt.Println("ошибка:", err)
		return
	}
	fmt.Println("принято")
}
