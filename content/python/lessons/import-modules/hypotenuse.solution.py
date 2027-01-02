import math

w, h = map(float, input().split())
diagonal = math.sqrt(w ** 2 + h ** 2)
print(f"{diagonal / 2.54:.1f}")
