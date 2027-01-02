package main

func triangleKind(a, b, c int) string {
	if a <= 0 || b <= 0 || c <= 0 {
		return "не треугольник"
	}
	if a+b <= c || a+c <= b || b+c <= a {
		return "не треугольник"
	}
	if a == b && b == c {
		return "равносторонний"
	}
	if a == b || b == c || a == c {
		return "равнобедренный"
	}
	return "разносторонний"
}
