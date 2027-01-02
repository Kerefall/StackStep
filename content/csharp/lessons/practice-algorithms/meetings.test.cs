await Check.Test("пример", () => Check.Equal(2, Clinic.Rooms([(0, 30), (10, 20), (30, 40)])));
await Check.Test("подряд", () => Check.Equal(1, Clinic.Rooms([(20, 30), (0, 10), (10, 20)])));
await Check.Test("все вместе", () => Check.Equal(3, Clinic.Rooms([(0, 50), (1, 50), (2, 50)])));
await Check.Test("нет приёмов", () => Check.Equal(0, Clinic.Rooms([])));
await Check.Test("кабинет освободился", () => Check.Equal(2, Clinic.Rooms([(0, 10), (5, 15), (10, 20), (15, 25)])));
