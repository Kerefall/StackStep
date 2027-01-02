import asyncio


async def load_all(names, fetch):
    values = await asyncio.gather(*(fetch(name) for name in names))
    return dict(zip(names, values))
