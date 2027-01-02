test("Один лишний", lambda: assert_equal(unused_imports("import os\nimport math\nprint(math.pi)"), ["os"]))
test("Несколько в строке", lambda: assert_equal(unused_imports("import sys, json, re\nre.compile('a')"), ["json", "sys"]))
test("Всё использовано", lambda: assert_equal(unused_imports("import os\nos.getcwd()"), []))
test("Без импортов", lambda: assert_equal(unused_imports("x = 1"), []))
