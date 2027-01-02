import tomllib


def all_dependencies(text):
    data = tomllib.loads(text)
    found = set(data.get("project", {}).get("dependencies", []))
    for group in data.get("dependency-groups", {}).values():
        found.update(group)
    return sorted(found)
