def leaderboard(players):
    ordered = sorted(players, key=lambda p: (-p[1], p[0]))
    names = []
    for name, points in ordered:
        names.append(name)
    return names
