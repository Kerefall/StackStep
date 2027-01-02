`git push` отправляет ветку, но не теги. Их указывают явно:

```text
$ git push
Everything up-to-date
$ git push origin v1.0.0
To github.com:anna-dev/cafe.git
 * [new tag]         v1.0.0 -> v1.0.0
```

`git push --tags` отправит **все** теги, включая личные закладки. Аккуратнее `git push --follow-tags`: ветка и аннотированные теги, которые на неё указывают.

Удаление тоже раздельное: локально `git tag -d v1.0.0`, на сервере `git push origin --delete v1.0.0`.
