from abc import ABC, abstractmethod


class Notifier(ABC):
    @abstractmethod
    def send(self, text):
        """Отправить текст и вернуть описание отправки."""


class Email(Notifier):
    def __init__(self, address):
        self.address = address

    def send(self, text):
        return f"письмо на {self.address}: {text}"


class Sms(Notifier):
    def __init__(self, phone):
        self.phone = phone

    def send(self, text):
        return f"смс на {self.phone}: {text[:10]}"


def notify_all(notifiers, text):
    return [n.send(text) for n in notifiers]
