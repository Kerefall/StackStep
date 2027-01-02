git remote add upstream https://github.com/cafe/site.git
git fetch upstream
git merge --ff-only upstream/main
git switch -c fix-title
echo "Кафе" > title.txt
git commit -am "Исправить заголовок"
git push -u origin fix-title
