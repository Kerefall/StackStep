def hops(graph, start, goal):
    if goal in graph[start]:
        return 1
    return -1
