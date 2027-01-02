code = int(input())
match code:
    case 200:
        print("успех")
    case 301 | 302:
        print("переезд")
    case 404:
        print("не найдено")
    case _:
        print("другой код")
