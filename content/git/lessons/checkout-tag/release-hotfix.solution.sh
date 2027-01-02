git switch -c hotfix v1.0.0
echo "sum=a+b" > price.txt
git commit -am "Исправить сумму"
git tag -a v1.0.1 -m "Исправление суммы"
