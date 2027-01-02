def make_url(host, *parts, **params):
    url = "/".join([host, *parts])
    if params:
        pairs = []
        for key, value in params.items():
            pairs.append(f"{key}={value}")
        url += "?" + "&".join(pairs)
    return url
