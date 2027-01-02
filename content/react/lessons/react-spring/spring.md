Обычный переход длится заданное время. Если на полпути нажать кнопку ещё раз, движение дёрнется. Предметы в жизни так не двигаются: у них есть скорость. **react-spring** описывает движение пружиной:

```jsx
import { animated, useSpring } from "@react-spring/web";

function Drawer({ open, children }) {
  const style = useSpring({
    x: open ? 0 : -240,
    opacity: open ? 1 : 0,
    config: { tension: 210, friction: 22 },
  });
  return <animated.aside style={style}>{children}</animated.aside>;
}
```

`tension` — натяжение, с ним движение быстрее. `friction` — трение, оно гасит колебания. Прервали на полпути — пружина продолжит с текущей скоростью.

Значения меняются, минуя рендер React: `animated.aside` обновляет стиль сам, поэтому анимация не вызывает компонент на каждом кадре. Обычный `aside` такой стиль не поймёт.

Кроме `useSpring`, есть `useTrail` для цепочки и `useTransition` для появления и ухода. Последний не стоит путать с одноимённым хуком React.

Motion тоже умеет пружины и проще для типичных интерфейсов. react-spring выбирают ради управления через хуки и рядом с трёхмерной графикой на react-three-fiber. Установка: `npm install @react-spring/web`.
