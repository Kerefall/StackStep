import asyncio


async def order(name, delay):
    return name


async def breakfast():
    return [order("кофе", 0.01)]
