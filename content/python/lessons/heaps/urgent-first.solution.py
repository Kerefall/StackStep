import heapq


class Hospital:
    def __init__(self):
        self._heap = []
        self._counter = 0

    def add(self, name, urgency):
        heapq.heappush(self._heap, (urgency, self._counter, name))
        self._counter += 1

    def next(self):
        if not self._heap:
            return None
        return heapq.heappop(self._heap)[2]
