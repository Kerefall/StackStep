s = input()
result = ""
current = s[0]
count = 0
for ch in s:
    if ch == current:
        count += 1
    else:
        result += f"{current}{count}"
        current = ch
        count = 1
result += f"{current}{count}"
print(result)
