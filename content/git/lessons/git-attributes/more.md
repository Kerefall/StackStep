```text
package-lock.json -diff
dist/** linguist-generated=true
docs/** export-ignore
```

- `-diff` — не показывать содержимое в diff;
- `linguist-generated` — подсказка GitHub: свернуть файл в PR и не учитывать в статистике языков;
- `export-ignore` — не включать в архив `git archive`.

Проверить, какие правила действуют на файл, можно командой:

```text
$ git check-attr -a deploy.sh
deploy.sh: text: set
deploy.sh: eol: lf
```
