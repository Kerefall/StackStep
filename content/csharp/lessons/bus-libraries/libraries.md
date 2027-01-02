Клиент брокера передаёт байты. Повторы, ошибки и преобразование в объекты пришлось бы писать самим. Это берут на себя библиотеки.

В **MassTransit** сообщение — обычный тип, а обработчик — класс:

```csharp
class OrderPaidConsumer : IConsumer<OrderPaid>
{
    public Task Consume(ConsumeContext<OrderPaid> context) =>
        SendReceiptAsync(context.Message.OrderId);
}
```

Он работает с RabbitMQ, Azure Service Bus и другими транспортами. С 9-й версии лицензия платная.

**NServiceBus** — коммерческий продукт с длинными процессами из нескольких шагов (сагами) и инструментами для разбора ошибок.

**EasyNetQ** — простая библиотека только для RabbitMQ:

```csharp
await bus.PubSub.PublishAsync(new OrderPaid(15));
```
