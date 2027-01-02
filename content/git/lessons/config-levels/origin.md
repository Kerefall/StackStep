Если Git ведёт себя не так, как вы ждёте, спросите, из какого файла взята настройка:

```text
$ git config --show-origin --get-all user.email
file:/home/anna/.gitconfig	anna@example.com
file:.git/config	a.petrova@company.example
```

Последняя строка побеждает. Убрать локальное значение можно командой `git config --local --unset user.email`, после этого снова действует глобальное.
