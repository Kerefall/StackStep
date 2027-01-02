import heapq


def travel_time(graph, start, goal):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        time, v = heapq.heappop(heap)
        if v == goal:
            return time
        if time > best[v]:
            continue
        for u, cost in graph[v]:
            new = time + cost
            if u not in best or new < best[u]:
                best[u] = new
                heapq.heappush(heap, (new, u))
    return -1
