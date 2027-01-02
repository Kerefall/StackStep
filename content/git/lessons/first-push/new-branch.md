Свежая ветка на сервере ещё не существует, и короткая команда остановится:

```text
$ git push
fatal: The current branch menu has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin menu

To have this happen automatically for branches without a tracking
upstream, see 'push.autoSetupRemote' in 'git help config'.
```

Выполните подсказанную команду. Если делать это каждый раз надоело: `git config --global push.autoSetupRemote true`.
