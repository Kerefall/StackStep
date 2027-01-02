import asyncio


async def limited_map(fn, items, limit):
    return await asyncio.gather(*(fn(x) for x in items))
