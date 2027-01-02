package main

import "fmt"

func main() {
	var charge, room int
	fmt.Scan(&charge, &room)

	rooms := 0
	for charge-room >= 15 {
		charge -= room
		rooms++
	}

	fmt.Println(rooms, charge)
}
