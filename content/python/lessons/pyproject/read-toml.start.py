import tomllib


def all_dependencies(text):
    data = tomllib.loads(text)
    return data["project"]["dependencies"]
