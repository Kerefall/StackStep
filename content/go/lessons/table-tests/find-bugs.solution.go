package main

type testCase struct {
	sum  int
	want int
}

func cases() []testCase {
	return []testCase{
		{sum: -5, want: -1},
		{sum: 0, want: -1},
		{sum: 1, want: 300},
		{sum: 500, want: 300},
		{sum: 1999, want: 300},
		{sum: 2000, want: 0},
		{sum: 5000, want: 0},
	}
}
