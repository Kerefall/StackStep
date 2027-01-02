package main

import "fmt"

func main() {
	temps := map[string]int{"Сочи": 12, "Пермь": 0, "Омск": -18}
	var city string
	fmt.Scan(&city)
	t := temps[city]
	if t == 0 {
		fmt.Println("нет данных")
		return
	}
	fmt.Println(t)
}
