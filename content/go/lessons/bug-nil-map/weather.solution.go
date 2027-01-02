package main

import "fmt"

func main() {
	temps := map[string]int{"Сочи": 12, "Пермь": 0, "Омск": -18}
	var city string
	fmt.Scan(&city)
	t, ok := temps[city]
	if !ok {
		fmt.Println("нет данных")
		return
	}
	fmt.Println(t)
}
