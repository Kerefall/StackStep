def build(keys):
    root = None
    for k in keys:
        root = insert(root, k)
    return root
test("По возрастанию", lambda: assert_equal(in_order(build([50, 30, 70, 20, 40])), [20, 30, 40, 50, 70]))
test("Повторы", lambda: assert_equal(in_order(build([5, 5, 1])), [1, 5]))
test("Пустое дерево", lambda: assert_equal(in_order(None), []))
def shape():
    root = build([50, 30, 70, 40])
    assert_equal((root.key, root.left.key, root.right.key, root.left.right.key), (50, 30, 70, 40))
test("Форма дерева", shape)
