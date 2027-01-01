# Проверки задач по языкам

`<language>.mjs` экспортирует `async function check({ w, step, read, fail, warn, norm, tmp, harnessVerdict })`.
Модуль обязан прогнать эталон и убедиться, что starter проверку не проходит. Вердикт должен совпадать с вердиктом в браузере.
