**Framer Motion** — самая популярная библиотека анимации для React. Теперь она называется **Motion**: пакет `motion`, импорт из `motion/react`. Старый пакет `framer-motion` ещё выходит, но в новом коде берите новое имя.

```jsx
import { AnimatePresence, motion } from "motion/react";

function Toast({ message }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
```

`motion.p` — обычный `p`, который понимает анимационные props. `initial` — начальный вид, `animate` — целевой, `exit` — уход. `AnimatePresence` задерживает удаление элемента, пока `exit` не закончится.

Ещё две сильные стороны: `layout` плавно передвигает элемент на новое место при перестановке списка, а жесты `whileHover`, `whileTap` и `drag` работают без своих обработчиков.

Чтобы учесть системную настройку движения, оберните приложение в `<MotionConfig reducedMotion="user">`.

Библиотека добавляет заметный объём кода. Ради одного плавного появления хватит CSS. Установка: `npm install motion`, в задачах пакет недоступен.
