name = input()
price = float(input())
discount = int(input())
new_price = price * (100 - discount) / 100
print(f"{name}: {new_price:.2f} руб. (-{discount}%)")
