**Сквозной тест** открывает настоящий браузер, нажимает кнопки и смотрит на экран.

**Playwright** от Microsoft управляет Chromium, Firefox и WebKit и имеет библиотеку для .NET:

```csharp
await page.GotoAsync("https://localhost:5001/login");
await page.GetByLabel("Почта").FillAsync("test@example.com");
await page.GetByRole(AriaRole.Button, new() { Name = "Войти" }).ClickAsync();
await Assertions.Expect(page.GetByText("Личный кабинет"))
    .ToBeVisibleAsync();
```

Playwright сам ждёт, пока элемент появится и станет доступен.

**Puppeteer** создан для управления Chrome из JavaScript. Для .NET есть его перенос, **PuppeteerSharp**. Его берут и для снимков страниц и PDF.

**Cypress** пишут только на JavaScript или TypeScript. У него удобное окно, где виден каждый шаг теста.

Такие тесты медленные и хрупкие. Ими покрывают главные пути: вход, оплату, оформление заказа. Остальное проверяют тестами поменьше.
