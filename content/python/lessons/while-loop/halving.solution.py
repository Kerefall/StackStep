length = int(input())
count = 0
while length > 10:
    length //= 2
    count += 1
print(count)
