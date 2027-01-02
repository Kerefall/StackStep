class Thermostat:
    def __init__(self, temperature):
        self.temperature = temperature

    def warmer(self):
        if self.temperature < 30:
            self.temperature += 1

    def colder(self):
        if self.temperature > 10:
            self.temperature -= 1

    def is_max(self):
        return self.temperature >= 30
