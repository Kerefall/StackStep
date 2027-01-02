def hub(graph):
    best = None
    for station in sorted(graph):
        if best is None or len(graph[station]) > len(graph[best]):
            best = station
    return best
