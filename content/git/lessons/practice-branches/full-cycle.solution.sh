git switch -c reviews
echo "Отзывы" > reviews.html
git add reviews.html
git commit -m "Добавить отзывы"
git switch main
git merge --no-ff reviews -m "Слить ветку reviews"
git branch -d reviews
