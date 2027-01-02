package main

import "fmt"

type Sensor interface {
	Read() (int, error)
}

type Notifier interface {
	Notify(text string) error
}

type fakeNotifier struct {
	messages []string
	err      error
}

func (f *fakeNotifier) Notify(text string) error {
	f.messages = append(f.messages, text)
	return f.err
}

func check(s Sensor, n Notifier) error {
	t, err := s.Read()
	if err != nil {
		return err
	}
	if t > 80 {
		return n.Notify(fmt.Sprintf("перегрев: %d", t))
	}
	return nil
}
