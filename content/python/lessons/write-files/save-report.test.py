import os as _os
import tempfile as _tempfile
def saved(scores, expected, before=None):
    with _tempfile.TemporaryDirectory() as folder:
        path = _os.path.join(folder, "s.txt")
        if before is not None:
            with open(path, "w", encoding="utf-8") as f:
                f.write(before)
        assert_equal(save_scores(path, scores), len(scores), "возвращённое число")
        with open(path, encoding="utf-8") as f:
            assert_equal(f.read(), expected)
test("Две записи", lambda: saved({"Ян": 5, "Ася": 9}, "Ася;9\nЯн;5\n"))
test("Пустой словарь", lambda: saved({}, ""))
test("Старое содержимое заменяется", lambda: saved({"Ян": 1}, "Ян;1\n", before="мусор\n"))
