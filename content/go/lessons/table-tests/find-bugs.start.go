package main

type testCase struct {
	sum  int
	want int
}

func cases() []testCase {
	return []testCase{
		{sum: 500, want: 300},
		{sum: 5000, want: 0},
	}
}
