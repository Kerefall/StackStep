import os as _os
import tempfile as _tempfile
def check(text, expected):
    with _tempfile.TemporaryDirectory() as folder:
        path = _os.path.join(folder, "app.log")
        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        assert_equal(summary(path), expected)
test("Три строки", lambda: check("2025-03-01 ERROR сбой диска\n2025-03-01 INFO старт\n2025-03-02 ERROR нет сети\n", {"ERROR": 2, "INFO": 1}))
test("Мусор пропущен", lambda: check("???\n\n2025-03-01 INFO старт системы\n", {"INFO": 1}))
test("Пустой файл", lambda: check("", {}))
