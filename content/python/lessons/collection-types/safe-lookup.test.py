test("Есть номер", lambda: assert_equal(phone_of({"Ян": "8 900-11"}, "Ян"), "890011"))
test("Нет имени", lambda: assert_equal(phone_of({}, "Ян"), None))
test("Аннотации", lambda: assert_equal((phone_of.__annotations__.get("book"), phone_of.__annotations__.get("name")), (dict[str, str], str)))
def result_type():
    assert_equal(set(getattr(phone_of.__annotations__.get("return"), "__args__", ())), {str, type(None)}, "тип результата")
test("Тип результата", result_type)
