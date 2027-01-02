test("Пересечения и касание", lambda: assert_equal(merge_meetings([(13, 15), (9, 11), (10, 12), (15, 16)]), [(9, 12), (13, 16)]))
test("Один внутри другого", lambda: assert_equal(merge_meetings([(1, 10), (2, 3)]), [(1, 10)]))
test("Не пересекаются", lambda: assert_equal(merge_meetings([(5, 6), (1, 2)]), [(1, 2), (5, 6)]))
test("Пусто", lambda: assert_equal(merge_meetings([]), []))
