def components(graph):
    seen = set()
    result = []
    for start in sorted(graph):
        if start in seen:
            continue
        seen.add(start)
        part = []
        stack = [start]
        while stack:
            v = stack.pop()
            part.append(v)
            for u in graph[v]:
                if u not in seen:
                    seen.add(u)
                    stack.append(u)
        result.append(sorted(part))
    return result
