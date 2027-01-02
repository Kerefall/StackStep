line = input().split()
name, *points = line
total = 0
for p in points:
    total += int(p)
print(f"{name}: {total}")
