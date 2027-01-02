Когда сервисов много, устные договорённости о полях JSON быстро расходятся. В **Protocol Buffers** формат описывают отдельным файлом, а код для разных языков создаёт генератор:

```proto
syntax = "proto3";

package shop;
option go_package = "example.com/shop/shoppb";

service Catalog {
  rpc GetBook(GetBookRequest) returns (Book);
}

message GetBookRequest {
  int64 id = 1;
}

message Book {
  int64 id = 1;
  string title = 2;
  repeated string tags = 3;
}
```

Числа после `=` — **номера полей**. В данных передаются они, а не имена, поэтому сообщения компактны. Номер нельзя менять или отдавать другому полю: старые программы прочитают не то. Удалённый номер помечают `reserved`.

Чтобы получить код на Go у себя, установите `protoc` и два дополнения:

```text
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
mkdir shoppb
protoc --go_out=. --go_opt=module=example.com/shop \
  --go-grpc_out=. --go-grpc_opt=module=example.com/shop shop.proto
```

Появятся файлы `shop.pb.go` с типами и `shop_grpc.pb.go` с интерфейсами сервера и клиента.

Двоичное сообщение глазами не прочитать, и без схемы оно почти бесполезно. Это плата за размер и скорость.
