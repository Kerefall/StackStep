steps = list(map(int, input().split()))
total = 0
for s in steps:
    total += s
average = total / len(steps)
result = []
for s in steps:
    if s > average:
        result.append(str(s))
if result:
    print(" ".join(result))
else:
    print("нет")
