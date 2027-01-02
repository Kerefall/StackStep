1. Напишите `RequestReader.TryRead`: `true` и заявка, если текст разобран; `false` при `JsonException` или результате `null`.
2. Напишите `BookingApi.Post(body, now)`: неразобранное тело — 400 с кодом `bad_json`, иначе вызовите `Create`.
