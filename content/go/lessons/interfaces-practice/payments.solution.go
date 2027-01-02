package main

import "errors"

type Payer interface {
	Pay(sum int) error
}

type Card struct {
	Balance int
	Limit   int
}

func (c *Card) Pay(sum int) error {
	if sum > c.Limit {
		return errors.New("превышен лимит")
	}
	if sum > c.Balance {
		return errors.New("недостаточно средств")
	}
	c.Balance -= sum
	return nil
}

type Bonus struct {
	Points int
}

func (b *Bonus) Pay(sum int) error {
	if sum > b.Points {
		return errors.New("недостаточно баллов")
	}
	b.Points -= sum
	return nil
}

func payAny(sum int, payers ...Payer) int {
	for i, p := range payers {
		if err := p.Pay(sum); err == nil {
			return i
		}
	}
	return -1
}
