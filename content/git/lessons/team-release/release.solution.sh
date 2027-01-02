git merge --no-ff feature/equipment -m "Слить список снаряжения"
git tag -a v1.0.0 -m "Первая версия"
git push origin main v1.0.0
git branch -d feature/equipment
git push origin --delete feature/equipment
