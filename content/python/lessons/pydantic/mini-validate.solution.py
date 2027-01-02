def validate(data, schema):
    result = {}
    errors = []
    for field, kind in schema.items():
        try:
            result[field] = kind(data[field])
        except (KeyError, ValueError, TypeError):
            errors.append(field)
    if errors:
        raise ValueError(", ".join(errors))
    return result
