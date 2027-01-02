await Check.Test("есть ник", () => Check.Equal("fox", Contacts.Display(new Person("Лиза", "fox", null))));
await Check.Test("ника нет", () => Check.Equal("Лиза", Contacts.Display(new Person("Лиза", null, null))));
await Check.Test("человека нет", () => Check.Equal("аноним", Contacts.Display(null)));
await Check.Test("домен", () => Check.Equal("mail.ru", Contacts.EmailDomain(new Person("Ян", null, "yan@mail.ru"))));
await Check.Test("почты нет", () => Check.True(Contacts.EmailDomain(new Person("Ян", null, null)) == null, "ожидался null"));
await Check.Test("человека нет, домена тоже", () => Check.True(Contacts.EmailDomain(null) == null, "ожидался null"));
