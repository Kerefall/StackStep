import json


class NotesApi:
    def __init__(self):
        self.notes = []

    def handle(self, method, path, body=None):
        if path != "/notes":
            return 404, {"error": "не найдено"}
        if method == "GET":
            return 200, self.notes
        if method == "POST":
            return self._create(body)
        return 405, {"error": "метод не поддерживается"}

    def _create(self, body):
        try:
            data = json.loads(body or "")
        except json.JSONDecodeError:
            data = None
        if not isinstance(data, dict) or not data.get("text"):
            return 400, {"error": "нужен text"}
        note = {"id": len(self.notes) + 1, "text": data["text"]}
        self.notes.append(note)
        return 201, note
