a = set(input().split())
b = set(input().split())
common = sorted(a & b)
if common:
    print(" ".join(common))
else:
    print("нет общих")
