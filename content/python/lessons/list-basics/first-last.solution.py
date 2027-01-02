stops = ["Парк", "Рынок", "Музей", "Вокзал"]
first = stops[0]
stops[0] = stops[-1]
stops[-1] = first
print(stops)
