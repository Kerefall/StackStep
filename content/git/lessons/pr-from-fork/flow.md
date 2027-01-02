1. Прочитайте правила проекта (`CONTRIBUTING.md`) и проверьте, нет ли уже такой задачи.
2. Сделайте форк и клонируйте **его**.
3. Добавьте исходный проект под именем `upstream`.
4. Создайте ветку, сделайте коммит, отправьте в `origin`, то есть в свой форк.
5. На GitHub откройте PR: base — исходный репозиторий и его `main`, head — ваш форк и ветка.

```text
git clone git@github.com:anna-dev/site.git
cd site
git remote add upstream git@github.com:cafe-team/site.git
git switch -c fix-typo
git push -u origin fix-typo
```

Галочка **Allow edits by maintainers** разрешает хозяевам проекта поправить вашу ветку. Обычно её оставляют.
