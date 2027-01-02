git pull
git switch -c feature/equipment
echo "палатка" > equipment.txt
git add equipment.txt
git commit -m "Добавить список снаряжения"
git push -u origin feature/equipment
