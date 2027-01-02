import os as _os
import tempfile as _tempfile
def with_text(text, expected):
    with _tempfile.TemporaryDirectory() as folder:
        path = _os.path.join(folder, "t.txt")
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        assert_equal(count_lines(path), expected)
test("Есть пустые строки", lambda: with_text("раз\n\nдва\n   \nтри", 3))
test("Пустой файл", lambda: with_text("", 0))
test("Русский текст", lambda: with_text("привет\n", 1))
test("Файла нет", lambda: assert_equal(count_lines("/нет/такого/файла.txt"), 0))
