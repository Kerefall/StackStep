git bisect start HEAD v1
git bisect run grep -q "a+b" sum.txt
git bisect reset
echo "Причесать код" > answer.txt
