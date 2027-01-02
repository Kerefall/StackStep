scores = list(map(int, input().split()))
scores.sort(reverse=True)
print(scores[0], scores[1], scores[2])
