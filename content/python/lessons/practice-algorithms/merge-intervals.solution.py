def merge_meetings(meetings):
    result = []
    for start, end in sorted(meetings):
        if result and start <= result[-1][1]:
            last_start, last_end = result[-1]
            result[-1] = (last_start, max(last_end, end))
        else:
            result.append((start, end))
    return result
