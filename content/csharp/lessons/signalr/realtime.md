В обычном HTTP начинает всегда клиент. Для чата или живого счёта матча этого мало. **WebSocket** — постоянное соединение, по которому обе стороны пишут когда угодно:

```csharp
using System.Net.WebSockets;

var app = WebApplication.CreateBuilder(args).Build();
app.UseWebSockets();
app.Map("/ws", async (HttpContext context) =>
{
    if (!context.WebSockets.IsWebSocketRequest)
    {
        context.Response.StatusCode = 400;
        return;
    }
    using var socket = await context.WebSockets.AcceptWebSocketAsync();
    await socket.SendAsync("привет"u8.ToArray(), WebSocketMessageType.Text, true, context.RequestAborted);
});
app.Run();
```

Это низкий уровень: разбор сообщений, обрывы и рассылку придётся писать самому. Всё это берёт на себя **SignalR**:

```csharp
using Microsoft.AspNetCore.SignalR;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<ChatHub>("/chat");
app.Run();

class ChatHub : Hub
{
    public Task Join(string room) => Groups.AddToGroupAsync(Context.ConnectionId, room);

    public Task Say(string room, string text) =>
        Clients.Group(room).SendAsync("message", text);
}
```

Он сам выбирает способ связи, если WebSocket недоступен, и умеет группы. Клиенты есть для JavaScript, C# и Java.

Если серверов несколько, нужен посредник между ними, например Redis. Если данные идут **только** к клиенту, подойдёт и более простой способ — Server-Sent Events.
