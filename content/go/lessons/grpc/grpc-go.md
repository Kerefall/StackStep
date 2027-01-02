gRPC вызывает методы из файла `.proto` по сети, поверх HTTP/2. Вы пишете обычные методы Go, сетевую часть берёт на себя библиотека. Примеры продолжают схему из прошлого урока; у себя добавьте `go get google.golang.org/grpc`.

```go
type server struct {
	shoppb.UnimplementedCatalogServer
}

func (s *server) GetBook(ctx context.Context, r *shoppb.GetBookRequest) (*shoppb.Book, error) {
	if r.GetId() != 7 {
		return nil, status.Errorf(codes.NotFound, "книга %d не найдена", r.GetId())
	}
	return &shoppb.Book{Id: 7, Title: "Обрыв"}, nil
}

func main() {
	lis, err := net.Listen("tcp", "localhost:50051")
	if err != nil {
		log.Fatal(err)
	}
	s := grpc.NewServer()
	shoppb.RegisterCatalogServer(s, &server{})
	log.Fatal(s.Serve(lis))
}
```

Встроенный `Unimplemented...` отвечает «не реализовано» за методы, которые появятся в схеме позже.

На стороне клиента:

```go
conn, err := grpc.NewClient("localhost:50051",
	grpc.WithTransportCredentials(insecure.NewCredentials()))
// проверка err, defer conn.Close()
client := shoppb.NewCatalogClient(conn)
book, err := client.GetBook(ctx, &shoppb.GetBookRequest{Id: 7})
```

`insecure` допустим только для местных проб, между серверами нужен TLS. Срок из `ctx` передаётся на сервер вместе с вызовом.

Когда выбирать: общение между своими сервисами, строгая схема, потоки данных. Для публичного API и браузера удобнее обычный HTTP с JSON: его можно проверить через `curl`, а gRPC из браузера требует посредника.
