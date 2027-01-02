money = int(input())
percent = int(input())
goal = int(input())
years = 0
while money < goal:
    money += money * percent / 100
    years += 1
print(years)
