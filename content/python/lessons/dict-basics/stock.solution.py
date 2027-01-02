stock = {"гвозди": 100, "болты": 40}
item = input()
if item in stock:
    stock[item] += 10
else:
    stock[item] = 10
print(stock)
