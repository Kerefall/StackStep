import tempfile as _tempfile
def sizes(files, expected):
    with _tempfile.TemporaryDirectory() as folder:
        for name, text in files.items():
            path = Path(folder) / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        assert_equal(logs_size(folder), expected)
test("Вложенные папки", lambda: sizes({"a.log": "12345", "x/b.log": "да", "x/y/c.log": "!"}, 8))
test("Другие файлы не считаются", lambda: sizes({"a.txt": "12345", "b.log": "1"}, 1))
test("Пустая папка", lambda: sizes({}, 0))
