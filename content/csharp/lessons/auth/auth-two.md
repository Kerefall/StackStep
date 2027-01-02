**Аутентификация** отвечает на вопрос «кто это?», **авторизация** — «что ему можно?». Порядок именно такой.

Сайтам с браузером подходит вход через **cookie**: браузер хранит его и прикладывает сам. Мобильным приложениям и другим сервисам чаще выдают **токен** (обычно JWT), который передают в заголовке `Authorization: Bearer ...`.

```csharp
using Microsoft.AspNetCore.Authentication.Cookies;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie();
builder.Services.AddAuthorization(o =>
    o.AddPolicy("Adult", p => p.RequireClaim("age-group", "adult")));

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/me", (HttpContext c) => c.User.Identity?.Name).RequireAuthorization();
app.MapGet("/bar", () => "меню").RequireAuthorization("Adult");
app.Run();
```

Сведения о пользователе — это **утверждения** (claims): имя, роль, возрастная группа. Политика проверяет нужные.

Содержимое JWT не зашифровано, его прочитает любой. Подпись лишь не даёт изменить данные. Не кладите туда секретов.

Хранение паролей и восстановление доступа не пишите сами: есть ASP.NET Core Identity и внешние службы входа.
