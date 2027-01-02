def build_graph(stations, roads):
    graph = {}
    for a, b in roads:
        graph[a] = [b]
    return graph
