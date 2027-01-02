git submodule update --init
cd lib
git switch main
git pull
cd ..
git add lib
git commit -m "Обновить библиотеку"
