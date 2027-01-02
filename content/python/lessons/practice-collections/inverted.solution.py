n = int(input())
who = {}
for i in range(n):
    name, *dishes = input().split()
    for dish in dishes:
        who.setdefault(dish, set()).add(name)
for dish in sorted(who):
    print(f"{dish}: {', '.join(sorted(who[dish]))}")
