В HTTP разговор начинает клиент. Для чата или табло этого мало: сервер должен прислать новость сам. **WebSocket** превращает HTTP-соединение в постоянное двустороннее.

Пользоваться протоколом напрямую хлопотно: нужно хранить список соединений, проверять, живы ли они, защищать запись. Библиотека Melody берёт это на себя. У себя: `go get github.com/olahol/melody`.

```go
package main

import (
	"log"
	"net/http"

	"github.com/olahol/melody"
)

func main() {
	m := melody.New()

	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		m.HandleRequest(w, r)
	})
	m.HandleMessage(func(s *melody.Session, msg []byte) {
		m.Broadcast(msg)
	})

	log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
```

Для пробы откройте страницу `http://localhost:8080` (код 404 не помешает) и выполните в консоли браузера:

```js
const ws = new WebSocket("ws://localhost:8080/ws")
ws.onmessage = e => console.log(e.data)
// чуть позже:
ws.send("привет")
```

`Broadcast` рассылает всем, `BroadcastFilter` — выбранным, `s.Set` и `s.Get` хранят данные соединения.

Граница применимости — **один процесс**. Если серверов два, клиенты разных серверов друг друга не услышат.

Когда данные идут только от сервера, посмотрите на Server-Sent Events: это обычный HTTP, он проще.
