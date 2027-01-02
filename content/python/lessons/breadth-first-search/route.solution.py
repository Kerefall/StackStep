from collections import deque


def route(graph, start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        v = queue.popleft()
        for u in graph[v]:
            if u not in came_from:
                came_from[u] = v
                queue.append(u)
    if goal not in came_from:
        return []
    path = []
    v = goal
    while v is not None:
        path.append(v)
        v = came_from[v]
    return path[::-1]
