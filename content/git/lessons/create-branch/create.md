`git branch` без параметров показывает список, звёздочкой отмечена текущая ветка. С именем — создаёт ветку, но **не переходит** в неё:

```text
$ git branch new-menu
$ git branch
* main
  new-menu
```

Обычно сразу хочется перейти. Это делает одна команда:

```text
$ git switch -c contacts
Switched to a new branch 'contacts'
$ git branch
* contacts
  main
  new-menu
```

Новая ветка начинается с текущего коммита. Чтобы начать с другого места, укажите его: `git switch -c fix main`.
