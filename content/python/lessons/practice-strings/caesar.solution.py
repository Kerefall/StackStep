alphabet = "abcdefghijklmnopqrstuvwxyz"
word = input()
shift = int(input())
result = ""
for ch in word:
    i = alphabet.find(ch)
    result += alphabet[(i + shift) % 26]
print(result)
