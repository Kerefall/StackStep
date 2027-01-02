import asyncio


async def fastest(fetchers):
    return await fetchers[0]()
