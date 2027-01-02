total = int(input())
card = input()
discount = 0
if card == "золотая":
    discount = 15
elif card == "обычная":
    discount = 5
if total >= 10000:
    discount += 5
print(discount)
