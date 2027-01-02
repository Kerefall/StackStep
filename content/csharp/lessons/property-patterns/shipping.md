Дана запись `Parcel(int Grams, string Country, bool Fragile)`. В классе `Post` напишите `Price(Parcel p)` по правилам, проверяя их сверху вниз:

1. тяжелее 20000 г — `ArgumentException`;
2. не Россия (`"RU"`) — 1500;
3. хрупкая — 500;
4. до 1000 г включительно — 200;
5. остальные — 350.
