def save_scores(path, scores):
    with open(path, "w", encoding="utf-8") as f:
        for name in sorted(scores):
            f.write(f"{name};{scores[name]}\n")
    return len(scores)
