n = int(input())
table = []
for i in range(n):
    table.append(input().split())
for row in table:
    print(" ".join(row))
