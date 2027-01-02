import asyncio


async def load_all(names, fetch):
    result = {}
    for name in names:
        result[name] = await fetch(name)
    return result
