class MovingAverage:
    def __init__(self, size):
        self.values = []

    def add(self, value):
        self.values.append(value)
        return sum(self.values) / len(self.values)
