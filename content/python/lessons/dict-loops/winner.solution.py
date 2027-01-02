n = int(input())
votes = {}
for i in range(n):
    name, count = input().split()
    votes[name] = int(count)
best = ""
best_count = -1
for name, count in votes.items():
    if count > best_count:
        best = name
        best_count = count
print(best)
