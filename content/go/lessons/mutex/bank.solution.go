package main

import (
	"sync"
	"time"
)

type Account struct {
	mu      sync.Mutex
	balance int
}

func pause() { time.Sleep(time.Microsecond) }

func (a *Account) Deposit(sum int) {
	a.mu.Lock()
	defer a.mu.Unlock()
	b := a.balance
	pause()
	a.balance = b + sum
}

func (a *Account) Withdraw(sum int) bool {
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.balance < sum {
		return false
	}
	pause()
	a.balance -= sum
	return true
}

func (a *Account) Balance() int {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.balance
}
