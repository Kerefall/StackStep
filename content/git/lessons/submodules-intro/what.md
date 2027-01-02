Ваш сайт использует общую библиотеку, у которой свой репозиторий. Копировать файлы неудобно: обновления придётся переносить вручную. **Подмодуль** (submodule) подключает другой репозиторий как папку и запоминает его **точный коммит**:

```text
$ git submodule add git@github.com:cafe-team/theme.git theme
Cloning into '/home/anna/site/theme'...
done.
$ cat .gitmodules
[submodule "theme"]
	path = theme
	url = git@github.com:cafe-team/theme.git
$ git commit -m "Подключить тему"
[main 91042b5] Подключить тему
 2 files changed, 4 insertions(+)
 create mode 100644 .gitmodules
 create mode 160000 theme
$ git ls-tree HEAD theme
160000 commit 57bb5f2ec7994ff45c67755f01da6517cb33c29e	theme
```

Вид `commit` в последней строке — суть механизма: вместо файлов темы хранится ссылка на её коммит. Адрес лежит в `.gitmodules`.
