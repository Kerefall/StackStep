a, op, b = input().split()
try:
    a = float(a)
    b = float(b)
    if op == "+":
        print(a + b)
    elif op == "-":
        print(a - b)
    elif op == "*":
        print(a * b)
    elif op == "/":
        print(a / b)
    else:
        print("неизвестный знак")
except ValueError:
    print("не число")
except ZeroDivisionError:
    print("деление на ноль")
