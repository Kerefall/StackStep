git init --bare /remotes/github.com/student/cafe.git
git init
git remote add origin https://github.com/student/cafe.git
mkdir -p docs/_assets
echo "<h1>Кафе</h1>" > docs/index.html && echo "h1{}" > docs/_assets/style.css
git add . && git commit -m "Создать сайт" && git push -u origin main
