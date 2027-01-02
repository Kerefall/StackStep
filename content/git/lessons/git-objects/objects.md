Внутри `.git` лежит хранилище объектов. Основных видов три:

- **blob** — содержимое одного файла, без имени;
- **tree** — папка: список имён и ссылок на blob и другие tree;
- **commit** — ссылка на корневой tree, на предыдущий коммит, автор и сообщение.

Заглянуть в объект можно командой `git cat-file -p`:

```text
$ git cat-file -p HEAD
tree d6039e2b98ff4de18267e94db99615e5f2b42458
parent dcd290382bc69397995f5665084e05cf851a63ba
author Анна Петрова <anna@example.com> 1772436060 +0300
committer Анна Петрова <anna@example.com> 1772436060 +0300

Добавить меню
$ git cat-file -p "HEAD^{tree}"
100644 blob 6ead8b6c03d69130a8b9658ae589c7da246304f3	index.html
100644 blob 4d4c6a12f34ef54fd2b41baf5d7f5e6d2203382a	menu.txt
```

`parent` — это и есть связь, которая превращает отдельные снимки в историю.
