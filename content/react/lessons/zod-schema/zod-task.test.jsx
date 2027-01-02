await test("верные данные преобразуются", () => {
  assertEqual(checkBooking({ guest: " Анна ", email: "anna@example.com", seats: "2", extra: 1 }), {
    data: { guest: "Анна", email: "anna@example.com", seats: 2 },
  });
});
await test("все ошибки сразу", () => {
  assertEqual(checkBooking({ guest: "  ", email: "anna", seats: "9" }), {
    errors: { guest: "Введите имя", email: "Неверная почта", seats: "Максимум 6 мест" },
  });
});
await test("ноль мест", () => {
  assertEqual(checkBooking({ guest: "А", email: "a@example.com", seats: "0" }).errors, { seats: "Минимум 1 место" });
});
await test("дробное число не проходит", () => {
  assert(checkBooking({ guest: "А", email: "a@example.com", seats: "1.5" }).errors?.seats);
});
