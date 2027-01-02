package main

import "fmt"

func main() {
	var city string
	var temp float64
	var humidity int
	fmt.Scan(&city, &temp, &humidity)

	fmt.Println(city, temp, humidity)
}
