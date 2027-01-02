Иногда файл нужно убрать из **каждого** коммита: случайно добавили видео на 300 МБ или личные данные. Это делают инструменты, которые переписывают всю историю.

Встроенная команда `git filter-branch` старая, медленная и с множеством ловушек. Сам Git предупреждает об этом и советует другую:

```text
$ git filter-branch --index-filter 'git rm -q --cached --ignore-unmatch video.mp4' --prune-empty HEAD
Rewrite 83f5ebeeceb57d0d60f45250e49c477c817cd269 (3/3) (0 seconds passed, remaining 0 predicted)
Ref 'refs/heads/main' was rewritten
$ git log --oneline
1e42a90 Добавить меню
4064743 Создать сайт
```

Коммит с видео исчез, а следующие получили новые хеши. Знать команду полезно: она встречается в старых инструкциях.
