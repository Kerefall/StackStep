import asyncio


async def fetch_or(fetch, seconds, default):
    try:
        async with asyncio.timeout(seconds):
            return await fetch()
    except (TimeoutError, ConnectionError):
        return default
