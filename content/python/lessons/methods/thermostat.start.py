class Thermostat:
    def __init__(self, temperature):
        self.temperature = temperature

    def warmer(self):
        self.temperature += 1
