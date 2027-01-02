n = int(input())
coldest = int(input())
for i in range(n - 1):
    t = int(input())
    if t < coldest:
        coldest = t
print(coldest)
