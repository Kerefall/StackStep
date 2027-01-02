Вы сделали коммит, а коллега успел отправить свой:

```text
$ git push
To github.com:cafe-team/site.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:cafe-team/site.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

Сервер защищает чужую работу. Если принять вашу ветку как есть, коммит коллеги пропадёт.

В сети часто советуют `git push --force`. Здесь это **сотрёт коммит коллеги**. Правильный путь — сначала забрать его.
