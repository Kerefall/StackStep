from dataclasses import dataclass


@dataclass
class Book:
    title: str
    author: str
    available: bool = True

    def take(self):
        if not self.available:
            raise RuntimeError("книга уже выдана")
        self.available = False

    def give_back(self):
        if self.available:
            raise RuntimeError("книга и так на месте")
        self.available = True
