package main

import "time"

type Account struct {
	balance int
}

func pause() { time.Sleep(time.Microsecond) }

func (a *Account) Deposit(sum int) {
	b := a.balance
	pause()
	a.balance = b + sum
}

func (a *Account) Withdraw(sum int) bool {
	if a.balance < sum {
		return false
	}
	pause()
	a.balance -= sum
	return true
}

func (a *Account) Balance() int {
	return a.balance
}
