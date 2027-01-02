Напишите функцию `playerReducer(state, action)`. Состояние: `{ track, playing, volume }`. Действия:

- `{ type: "toggled" }` меняет `playing` на противоположное;
- `{ type: "track_selected", track }` ставит дорожку и включает воспроизведение;
- `{ type: "volume_changed", delta }` прибавляет `delta` к громкости, результат остаётся в пределах от 0 до 100;
- для любого другого типа выбрасывается `Error`.

Состояние не меняйте на месте.
