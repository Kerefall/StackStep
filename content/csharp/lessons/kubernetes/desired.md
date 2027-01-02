Когда серверов и контейнеров много, вручную за ними не уследить. **Kubernetes** получает описание желаемого и сам поддерживает его:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 3
  selector:
    matchLabels: { app: shop }
  template:
    metadata:
      labels: { app: shop }
    spec:
      containers:
        - name: shop
          image: registry.example.com/shop:1.2
```

Здесь три копии приложения. Если одна упадёт, Kubernetes запустит новую. **Pod** — один такой запущенный экземпляр, **Service** даёт всем копиям общий адрес.

Чтобы узнавать о здоровье приложения, ему задают проверки. В ASP.NET Core их отдают так:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHealthChecks();

var app = builder.Build();
app.MapHealthChecks("/health");
app.Run();
```
