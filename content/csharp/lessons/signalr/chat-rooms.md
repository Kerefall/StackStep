Напишите класс `Rooms`, который хранит участников и рассылает сообщения. Отправка клиенту — `Action<string, string>`: номер соединения и текст.

- `Join(string room, string id)` и `Leave(string room, string id)`;
- `Disconnect(string id)` — убрать из всех комнат;
- `Send(string room, string from, string text)` — отправить всем в комнате, **кроме отправителя**. Если отправителя в комнате нет, не отправлять никому. Порядок получателей — по `StringComparer.Ordinal`.
