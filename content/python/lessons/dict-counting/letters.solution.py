word = input()
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
best = word[0]
for ch, n in counts.items():
    if n > counts[best]:
        best = ch
print(best, counts[best])
