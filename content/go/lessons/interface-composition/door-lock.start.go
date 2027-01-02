package main

type Locker interface{ Lock() string }
type Alarm interface{ Arm() string }

type SafeDoor interface {
	Locker
}

func leave(d SafeDoor) string {
	return d.Lock()
}
