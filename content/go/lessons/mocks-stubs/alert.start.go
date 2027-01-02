package main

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
	return nil
}

func check(s Sensor, n Notifier) error {
	return nil
}
