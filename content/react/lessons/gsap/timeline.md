Посадочная страница, где заголовок выезжает, затем по буквам появляется текст, а картинка движется вслед за прокруткой. Для таких сценариев создан **GSAP** — библиотека анимации, не связанная с React. С 2025 года она бесплатна вместе со всеми дополнениями.

Главный инструмент — шкала, на которой шаги выстроены по порядку:

```jsx
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function Hero() {
  const container = useRef(null);

  useGSAP(() => {
    gsap.timeline()
      .from(".title", { y: 40, opacity: 0, duration: 0.6 })
      .from(".card", { y: 20, opacity: 0, stagger: 0.1 }, "-=0.2");
  }, { scope: container });

  return (
    <section ref={container}>
      <h1 className="title">Курсы</h1>
      <div className="card">Go</div>
      <div className="card">React</div>
    </section>
  );
}
```

`stagger` запускает карточки друг за другом, `"-=0.2"` начинает шаг чуть раньше конца предыдущего.

GSAP меняет страницу напрямую, мимо React. Поэтому нужен `useGSAP`: он работает как эффект и сам отменяет анимации при удалении компонента. `scope` ограничивает поиск селекторов этим компонентом.

Дополнение ScrollTrigger связывает шкалу с прокруткой. Установка: `npm install gsap @gsap/react`.
