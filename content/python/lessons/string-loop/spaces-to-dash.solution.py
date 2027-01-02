title = input()
slug = ""
for ch in title.lower():
    if ch.isalpha() or ch.isdigit():
        slug += ch
    elif ch == " ":
        slug += "-"
print(slug)
