await Check.Test("лёгкая", () => Check.Equal(200, Post.Price(new Parcel(1000, "RU", false))));
await Check.Test("обычная", () => Check.Equal(350, Post.Price(new Parcel(1001, "RU", false))));
await Check.Test("хрупкая", () => Check.Equal(500, Post.Price(new Parcel(300, "RU", true))));
await Check.Test("за границу", () => Check.Equal(1500, Post.Price(new Parcel(300, "KZ", true))));
await Check.Test("слишком тяжёлая", () => Check.Throws<ArgumentException>(() => { Post.Price(new Parcel(20001, "KZ", false)); }));
await Check.Test("ровно 20 кг", () => Check.Equal(350, Post.Price(new Parcel(20000, "RU", false))));
