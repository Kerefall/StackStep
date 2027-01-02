import csv
import io
import json


def convert(text):
    items = []
    for row in csv.DictReader(io.StringIO(text)):
        items.append({"name": row["name"], "price": int(row["price"])})
    return json.dumps(items, ensure_ascii=False)
