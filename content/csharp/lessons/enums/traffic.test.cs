await Check.Test("после красного", () => Check.Equal(Light.Green, Traffic.Next(Light.Red)));
await Check.Test("после зелёного", () => Check.Equal(Light.Yellow, Traffic.Next(Light.Green)));
await Check.Test("после жёлтого", () => Check.Equal(Light.Red, Traffic.Next(Light.Yellow)));
await Check.Test("ехать можно", () => Check.True(Traffic.CanGo(Light.Green), "зелёный разрешает"));
await Check.Test("ехать нельзя", () => Check.True(!Traffic.CanGo(Light.Red) && !Traffic.CanGo(Light.Yellow), "красный и жёлтый запрещают"));
