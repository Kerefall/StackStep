echo "local.db" > .gitignore
git rm --cached local.db
git add .gitignore
git commit -m "Не хранить локальную базу"
