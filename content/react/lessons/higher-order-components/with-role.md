Напишите `withRole(Component, role)`. Он возвращает компонент с дополнительным prop `user`:

- если `user?.role` равен `role`, показывается `Component` со всеми props, включая `user`;
- иначе — абзац `Нет доступа`.
