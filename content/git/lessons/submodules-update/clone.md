Обычный `git clone` подмодули не скачивает:

```text
$ git clone -q git@github.com:cafe-team/site.git
$ cd site
$ git submodule status
-577f18d7382c7aa789c8f163a8fcac291894d103 theme
$ git submodule update --init
Submodule 'theme' (git@github.com:cafe-team/theme.git) registered for path 'theme'
Cloning into '/home/anna/site/theme'...
done.
Submodule path 'theme': checked out '577f18d7382c7aa789c8f163a8fcac291894d103'
```

Минус в начале строки означает «не загружен». Сразу всё скачает `git clone --recurse-submodules адрес`.

После каждого `git pull`, который меняет версию подмодуля, нужен `git submodule update`.
