**Образ** — упакованное приложение вместе со всем нужным для запуска. **Контейнер** — запущенный образ. Рецепт сборки пишут в файле `Dockerfile`:

```text
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish Shop.Api.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

Сборка идёт в два этапа: в первом есть весь SDK, в итоговый образ попадает только готовое приложение и среда выполнения. Он меньше и безопаснее. `USER $APP_UID` запускает приложение не от администратора.

Приложения ASP.NET Core в этих образах слушают порт 8080:

```bash
docker build -t shop .
docker run -p 5000:8080 shop
```
