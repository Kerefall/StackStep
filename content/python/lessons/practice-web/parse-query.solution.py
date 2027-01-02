from urllib.parse import parse_qsl, urlsplit


def parse_url(url):
    parts = urlsplit(url)
    return parts.path, dict(parse_qsl(parts.query))
