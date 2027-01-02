```text
git lfs install               # один раз на компьютере
git lfs track "*.psd"         # записать правило
git add .gitattributes
git add design.psd
git commit -m "Добавить макет"
git lfs ls-files              # проверить
```

`track` добавляет строку в `.gitattributes`. Сохраните её **до** добавления файлов: прежние коммиты правило не меняет, для них есть `git lfs migrate`, который переписывает историю.

Хранилище и трафик LFS учитываются по тарифу, проверьте свои пределы на GitHub. То, что можно собрать заново, в LFS не кладите: для готовых сборок есть Releases и Packages.
