echo "* text=auto" > .gitattributes
echo "*.sh text eol=lf" >> .gitattributes
echo "*.png binary" >> .gitattributes
git add .gitattributes
git commit -m "Настроить концы строк"
