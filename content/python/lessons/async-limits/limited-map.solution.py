import asyncio


async def limited_map(fn, items, limit):
    semaphore = asyncio.Semaphore(limit)

    async def run(item):
        async with semaphore:
            return await fn(item)

    return await asyncio.gather(*(run(x) for x in items))
