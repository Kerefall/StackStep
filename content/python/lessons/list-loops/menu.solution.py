n = int(input())
dishes = []
for i in range(n):
    dishes.append(input())
for i, dish in enumerate(dishes, start=1):
    print(f"{i}) {dish}")
