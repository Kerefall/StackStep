package main

func change(sum int) (hundreds, tens, rest int) {
	hundreds = sum / 100
	tens = sum % 100 / 10
	rest = sum % 10
	return hundreds, tens, rest
}
