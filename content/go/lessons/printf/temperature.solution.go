package main

import "fmt"

func main() {
	var city string
	var temp float64
	var humidity int
	fmt.Scan(&city, &temp, &humidity)

	fmt.Printf("%s: %.1f°C, влажность %d%%\n", city, temp, humidity)
}
