n = int(input())
last = n % 10
if 11 <= n % 100 <= 14:
    word = "лет"
elif last == 1:
    word = "год"
elif 2 <= last <= 4:
    word = "года"
else:
    word = "лет"
print(n, word)
