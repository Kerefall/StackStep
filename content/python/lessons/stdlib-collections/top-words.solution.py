from collections import Counter


def top_words(text, n):
    counts = Counter(text.lower().split())
    result = []
    for word, count in counts.most_common(n):
        result.append(word)
    return result
