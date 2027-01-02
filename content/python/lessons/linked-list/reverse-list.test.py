def build(values):
    head = None
    for v in reversed(values):
        head = Node(v, head)
    return head
def values(head, limit=100):
    out = []
    while head is not None and len(out) < limit:
        out.append(head.value)
        head = head.next
    return out
test("Три узла", lambda: assert_equal(values(reverse(build([1, 2, 3]))), [3, 2, 1]))
test("Один узел", lambda: assert_equal(values(reverse(build([1]))), [1]))
test("Пустой список", lambda: assert_equal(reverse(None), None))
def same_nodes():
    head = build([1, 2])
    second = head.next
    assert reverse(head) is second, "нужно менять ссылки, а не создавать узлы"
test("Узлы те же", same_nodes)
