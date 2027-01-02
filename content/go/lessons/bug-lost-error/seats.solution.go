package main

import (
	"errors"
	"fmt"
)

var ErrNoSeats = errors.New("нет мест")

func book(free, want int) error {
	if want > free {
		return fmt.Errorf("бронь на %d: %w", want, ErrNoSeats)
	}
	return nil
}

func main() {
	var free, want int
	fmt.Scan(&free, &want)
	err := book(free, want)
	switch {
	case err == nil:
		fmt.Println("забронировано")
	case errors.Is(err, ErrNoSeats):
		fmt.Println("запишитесь в лист ожидания")
	default:
		fmt.Println("неизвестный сбой")
	}
}
