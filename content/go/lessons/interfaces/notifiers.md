Объявлен интерфейс `Notifier`. Напишите:

- тип `SMS` с полем `Phone string` и методом `Message(text string) string`, который возвращает `смс на <телефон>: <текст>`;
- тип `Push` без полей, его метод возвращает `push: <текст>`;
- функцию `broadcast(list []Notifier, text string) []string`, которая собирает сообщения от всех по порядку.
