Файл `.github/dependabot.yml` включает регулярные PR с новыми версиями:

```text
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
```

Второй блок следит за версиями действий в workflow.

PR от Dependabot — обычное предложение: прочитайте список изменений и дождитесь тестов. Обновление без тестов — лотерея, поэтому сначала настройте CI.
