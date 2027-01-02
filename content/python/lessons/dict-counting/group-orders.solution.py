n = int(input())
totals = {}
for i in range(n):
    client, amount = input().split()
    totals[client] = totals.get(client, 0) + int(amount)
for client, total in totals.items():
    print(f"{client}: {total}")
