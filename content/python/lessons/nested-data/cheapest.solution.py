flights = [
    {"number": "A1", "city": "Сочи", "price": 7000},
    {"number": "B7", "city": "Казань", "price": 4500},
    {"number": "C3", "city": "Сочи", "price": 5200},
    {"number": "D9", "city": "Сочи", "price": 6100},
]
city = input()
best = None
for flight in flights:
    if flight["city"] == city:
        if best is None or flight["price"] < best["price"]:
            best = flight
if best is None:
    print("нет рейсов")
else:
    print(best["number"])
