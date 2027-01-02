def text_stats(text):
    words = text.split()
    if not words:
        return {"words": 0, "longest": "", "avg": 0}
    total = 0
    for w in words:
        total += len(w)
    return {
        "words": len(words),
        "longest": max(words, key=len),
        "avg": round(total / len(words), 1),
    }
