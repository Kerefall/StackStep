package main

type Locker interface{ Lock() string }
type Alarm interface{ Arm() string }

type SafeDoor interface {
	Locker
	Alarm
}

func leave(d SafeDoor) string {
	locked := d.Lock()
	armed := d.Arm()
	return locked + ", " + armed
}
