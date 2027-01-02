n = int(input())
table = []
for i in range(n):
    table.append(input().split())
for col in range(len(table[0])):
    new_row = []
    for row in table:
        new_row.append(row[col])
    print(" ".join(new_row))
