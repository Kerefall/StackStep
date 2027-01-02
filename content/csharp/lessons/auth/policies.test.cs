var ann = new User(5, "editor");
await Check.Test("не вошёл", () => Check.Equal(401, Access.Check(null, null, false, 0)));
await Check.Test("достаточно войти", () => Check.Equal(200, Access.Check(ann, null, false, 0)));
await Check.Test("нужная роль", () => Check.Equal(200, Access.Check(ann, "editor", false, 0)));
await Check.Test("чужая роль", () => Check.Equal(403, Access.Check(ann, "accountant", false, 0)));
await Check.Test("владелец", () => Check.Equal(200, Access.Check(ann, null, true, 5)));
await Check.Test("не владелец", () => Check.Equal(403, Access.Check(ann, "editor", true, 6)));
await Check.Test("администратор", () => Check.Equal(200, Access.Check(new User(1, "admin"), "accountant", true, 6)));
