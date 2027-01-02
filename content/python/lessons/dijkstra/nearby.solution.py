import heapq


def within(graph, start, limit):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        time, v = heapq.heappop(heap)
        if time > best[v]:
            continue
        for u, cost in graph[v]:
            new = time + cost
            if new <= limit and (u not in best or new < best[u]):
                best[u] = new
                heapq.heappush(heap, (new, u))
    return sorted(best)
