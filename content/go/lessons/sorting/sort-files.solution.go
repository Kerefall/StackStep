package main

import (
	"cmp"
	"slices"
)

type File struct {
	Name  string
	Size  int
	IsDir bool
}

func sortFiles(files []File) {
	slices.SortFunc(files, func(a, b File) int {
		if a.IsDir != b.IsDir {
			if a.IsDir {
				return -1
			}
			return 1
		}
		return cmp.Or(
			cmp.Compare(b.Size, a.Size),
			cmp.Compare(a.Name, b.Name),
		)
	})
}
