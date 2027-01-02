n = int(input())
best = 0
for i in range(n):
    value = int(input())
    if value > best:
        best = value
print(best)
