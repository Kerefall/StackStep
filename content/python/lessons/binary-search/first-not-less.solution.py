def first_from(prices, minimum):
    low, high = 0, len(prices) - 1
    answer = -1
    while low <= high:
        mid = (low + high) // 2
        if prices[mid] >= minimum:
            answer = mid
            high = mid - 1
        else:
            low = mid + 1
    return answer
