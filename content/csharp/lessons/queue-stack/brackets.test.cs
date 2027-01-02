await Check.Test("правильные", () => Check.True(Brackets.IsBalanced("(a[1] + 2)"), "скобки верны"));
await Check.Test("разный вид", () => Check.True(!Brackets.IsBalanced("(]"), "вид скобок не совпал"));
await Check.Test("не закрыты", () => Check.True(!Brackets.IsBalanced("(("), "скобки не закрыты"));
await Check.Test("лишняя закрывающая", () => Check.True(!Brackets.IsBalanced(")"), "закрывать нечего"));
await Check.Test("перекрёст", () => Check.True(!Brackets.IsBalanced("([)]"), "порядок нарушен"));
await Check.Test("без скобок", () => Check.True(Brackets.IsBalanced("текст"), "ошибок нет"));
