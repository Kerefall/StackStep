import asyncio


async def order(name, delay):
    await asyncio.sleep(delay)
    return f"{name} подан"


async def breakfast():
    coffee = await order("кофе", 0.01)
    omelet = await order("омлет", 0.01)
    return [coffee, omelet]
