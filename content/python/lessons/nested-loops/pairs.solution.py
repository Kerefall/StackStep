total = int(input())
ways = 0
for twos in range(total // 2 + 1):
    for fives in range(total // 5 + 1):
        if twos * 2 + fives * 5 == total:
            ways += 1
print(ways)
