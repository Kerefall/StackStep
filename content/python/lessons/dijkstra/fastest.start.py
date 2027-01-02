def travel_time(graph, start, goal):
    for u, cost in graph[start]:
        if u == goal:
            return cost
    return -1
