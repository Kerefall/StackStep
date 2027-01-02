package main

type Account struct {
	Owner   string
	Balance int
}

func transfer(from, to *Account, sum int) bool {
	if sum <= 0 || from.Balance < sum {
		return false
	}
	from.Balance -= sum
	to.Balance += sum
	return true
}
