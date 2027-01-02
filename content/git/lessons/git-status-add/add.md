Добавим один файл и посмотрим снова:

```text
$ git add index.html
$ git status
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   index.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	notes.txt
```

Раздел `Changes to be committed` — это содержимое индекса. Короткая форма показывает то же самое компактно:

```text
$ git status -s
A  index.html
?? notes.txt
```

`A` — файл добавлен в индекс, `??` — не отслеживается.

`git add` принимает несколько имён, папку или точку: `git add .` добавит всё в текущей папке. Точка удобна, но сначала посмотрите `git status`, чтобы не прихватить лишнего.
