import asyncio


async def fetch_or(fetch, seconds, default):
    return await fetch()
