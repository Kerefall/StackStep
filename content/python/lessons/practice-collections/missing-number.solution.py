n = int(input())
returned = set(map(int, input().split()))
missing = sorted(set(range(1, n + 1)) - returned)
if missing:
    print(" ".join(map(str, missing)))
else:
    print("все на месте")
