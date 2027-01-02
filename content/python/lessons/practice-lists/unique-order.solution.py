words = input().split()
result = []
for w in words:
    if w not in result:
        result.append(w)
print(" ".join(result))
