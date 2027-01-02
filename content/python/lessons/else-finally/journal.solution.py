def run(operation, journal):
    try:
        result = operation()
    except ZeroDivisionError:
        journal.append("error")
        return None
    else:
        journal.append("ok")
        return result
    finally:
        journal.append("done")
