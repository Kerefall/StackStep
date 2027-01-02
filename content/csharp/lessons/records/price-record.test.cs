var lamp = new Product("Лампа", 200m);
await Check.Test("скидка", () => Check.Equal(150m, lamp.Discount(25).Price));
await Check.Test("имя сохранилось", () => Check.Equal("Лампа", lamp.Discount(25).Name));
await Check.Test("исходный не изменился", () =>
{
    lamp.Discount(50);
    Check.Equal(200m, lamp.Price);
});
await Check.Test("сравнение по содержимому", () => Check.Equal(new Product("Лампа", 180m), lamp.Discount(10)));
