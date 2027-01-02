**ActiveMQ** — брокер от Apache. Его часто встречают там, где уже есть системы на Java: он поддерживает стандарт JMS и протоколы AMQP, MQTT, STOMP.

**Azure Service Bus** — брокер как услуга в облаке Azure: ничего не нужно устанавливать. Есть очереди и темы с подписками:

```csharp
await using var client = new ServiceBusClient(connection);
var sender = client.CreateSender("orders");
await sender.SendMessageAsync(new ServiceBusMessage(json));
```

**NetMQ** — не брокер, а библиотека, перенос ZeroMQ на C#. Программы соединяются напрямую. Это быстро, но хранить сообщения и повторять доставку придётся самим.

Если обработка сообщения снова и снова падает, брокеры вроде Service Bus переносят его в **очередь мёртвых писем** (dead-letter queue). Оно не мешает остальным, а человек может разобраться, что пошло не так.
