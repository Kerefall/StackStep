package main

type Payer interface {
	Pay(sum int) error
}

type Card struct {
	Balance int
	Limit   int
}

func (c *Card) Pay(sum int) error {
	c.Balance -= sum
	return nil
}

type Bonus struct {
	Points int
}

func (b *Bonus) Pay(sum int) error {
	b.Points -= sum
	return nil
}

func payAny(sum int, payers ...Payer) int {
	return -1
}
