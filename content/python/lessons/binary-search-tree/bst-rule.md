Отсортированный список быстро ищет, но медленно вставляет. **Двоичное дерево поиска** старается уметь и то и другое. У каждого узла до двух детей. Правило: всё в левом поддереве меньше узла, всё в правом — больше.

```text
        50
       /  \
     30    70
    /  \     \
  20    40    90
```

Ищем 40: меньше 50 — налево, больше 30 — направо, нашли. Три сравнения вместо перебора.

```python
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

def contains(node, key):
    while node is not None and node.key != key:
        node = node.left if key < node.key else node.right
    return node is not None

root = Node(50)
root.left = Node(30)
root.left.right = Node(40)
print(contains(root, 40), contains(root, 60))
```

Вывод:

```text
True False
```

Операции стоят столько, какова высота дерева: O(log n), если оно ветвится равномерно. Но если вставлять 1, 2, 3, 4 по порядку, дерево вытянется в цепочку, и выйдет O(n). Поэтому на практике берут самобалансирующиеся деревья.
