Компоненты по отдельности работают, а оплата не проходит: сервер вернул другой формат. Такое ловят **сквозные** тесты (end-to-end): они открывают браузер и проходят весь путь.

```js
import { expect, test } from "@playwright/test";

test("покупка товара", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByRole("link", { name: "Чай" }).click();
  await page.getByRole("button", { name: "Купить" }).click();
  await expect(page.getByRole("listitem")).toHaveText(["Чай"]);
});
```

**Playwright** от Microsoft управляет движками Chromium, Firefox и WebKit, запускает тесты параллельно и сам ждёт, пока элемент станет доступен. Установка: `npm init playwright@latest`.

**Cypress** появился раньше и полюбился наглядным окном, где виден каждый шаг:

```js
cy.visit("/");
cy.contains("a", "Чай").click();
cy.contains("button", "Купить").click();
cy.get("li").should("have.text", "Чай");
```

Его команды выстраиваются в очередь, `await` с ними не используют.

Для нового проекта чаще выбирают Playwright: больше браузеров, проще параллельный запуск. Работающие тесты на Cypress менять не нужно.

Сквозные тесты медленные и чувствительны к окружению. Покройте ими несколько главных сценариев: вход, покупка, оплата. Не ставьте паузы вроде `waitForTimeout(3000)`: ждите появления конкретного элемента.
