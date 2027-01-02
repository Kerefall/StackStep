test("Один подорожал", lambda: assert_equal(raised({"чай": 90, "сыр": 300}, {"чай": 110, "сыр": 290, "сок": 80}), {"чай": 20}))
test("Цены те же", lambda: assert_equal(raised({"чай": 90}, {"чай": 90}), {}))
test("Товар исчез", lambda: assert_equal(raised({"чай": 90}, {}), {}))
