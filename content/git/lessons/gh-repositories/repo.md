```text
gh repo create cafe-site --private --clone
gh repo create cafe-site --public --source=. --push
gh repo clone cafe-team/site
gh repo fork cafe-team/site --clone
gh repo view --web
gh repo sync
```

Первая строка создаёт пустой репозиторий и клонирует его. Вторая берёт **текущую папку** с готовыми коммитами, создаёт репозиторий на GitHub, подключает `origin` и отправляет ветку. Это замена трём действиям: форма на сайте, `git remote add`, `git push -u`.

`gh repo fork --clone` для чужого проекта делает форк, клонирует его и сам добавляет исходный репозиторий под именем `upstream`.

`gh repo edit` меняет описание и настройки. Удаление (`gh repo delete`) необратимо и требует отдельного права, которое по умолчанию не выдаётся.
