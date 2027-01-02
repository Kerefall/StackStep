В классе `Access` напишите `Check(User? user, string? role, bool ownerOnly, int ownerId)`, возвращающий код:

- `user` равен `null` → `401`;
- роль `admin` → всегда `200`;
- если `role` задана и у пользователя другая → `403`;
- если `ownerOnly` и `user.Id` не равен `ownerId` → `403`;
- иначе `200`.
