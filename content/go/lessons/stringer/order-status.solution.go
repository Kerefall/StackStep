package main

import "fmt"

type Status int

func (s Status) String() string {
	switch s {
	case 0:
		return "новый"
	case 1:
		return "в пути"
	case 2:
		return "доставлен"
	}
	return fmt.Sprintf("статус(%d)", int(s))
}
