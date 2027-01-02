def reach(graph, start):
    seen = {start}
    stack = [start]
    while stack:
        v = stack.pop()
        for u in graph[v]:
            if u not in seen:
                seen.add(u)
                stack.append(u)
    return sorted(seen)
