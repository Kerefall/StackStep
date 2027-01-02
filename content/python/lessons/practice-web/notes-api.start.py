import json


class NotesApi:
    def __init__(self):
        self.notes = []

    def handle(self, method, path, body=None):
        return 200, self.notes
