await Check.Test("верная реализация проходит", () => Check.True(AgeRuleTests.Passes(a => a < 7 || a >= 65), "верный код забракован"));
await Check.Test("поймана ошибка у семилетних", () => Check.True(!AgeRuleTests.Passes(a => a <= 7 || a >= 65), "7 лет — уже платно"));
await Check.Test("поймана ошибка у шестилетних", () => Check.True(!AgeRuleTests.Passes(a => a < 6 || a >= 65), "6 лет — ещё бесплатно"));
await Check.Test("поймана ошибка в 65 лет", () => Check.True(!AgeRuleTests.Passes(a => a < 7 || a > 65), "65 лет — уже бесплатно"));
await Check.Test("поймана ошибка в 64 года", () => Check.True(!AgeRuleTests.Passes(a => a < 7 || a >= 64), "64 года — ещё платно"));
await Check.Test("забыли пожилых", () => Check.True(!AgeRuleTests.Passes(a => a < 7), "пожилые не учтены"));
