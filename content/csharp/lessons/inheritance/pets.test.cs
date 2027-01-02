var pass = new FamilyPass("Бассейн", 9000, 4);
await Check.Test("название", () => Check.Equal("Бассейн", pass.Title));
await Check.Test("цена", () => Check.Equal(9000, pass.Price));
await Check.Test("число людей", () => Check.Equal(4, pass.People));
await Check.Test("на человека", () => Check.Equal(2250, pass.PricePerPerson()));
await Check.Test("это Pass", () =>
{
    Pass p = pass;
    Check.Equal(9000, p.Price);
});
