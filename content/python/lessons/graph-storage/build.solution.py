def build_graph(stations, roads):
    graph = {s: set() for s in stations}
    for a, b in roads:
        graph[a].add(b)
        graph[b].add(a)
    return {s: sorted(near) for s, near in graph.items()}
