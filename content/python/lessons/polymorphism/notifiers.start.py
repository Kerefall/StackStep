from abc import ABC, abstractmethod


class Notifier(ABC):
    pass


def notify_all(notifiers, text):
    return []
