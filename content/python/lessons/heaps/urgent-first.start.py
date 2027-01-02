import heapq


class Hospital:
    def __init__(self):
        self._heap = []

    def add(self, name, urgency):
        heapq.heappush(self._heap, (urgency, name))

    def next(self):
        return heapq.heappop(self._heap)[1]
