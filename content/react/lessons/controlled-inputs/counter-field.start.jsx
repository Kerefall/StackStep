import { useState } from "react";

export default function Comment() {
  return (
    <div>
      <label htmlFor="comment">Комментарий</label>
      <textarea id="comment" />
      <p>Осталось: 20</p>
      <label>
        <input type="checkbox" /> Согласен с правилами
      </label>
      <button>Отправить</button>
    </div>
  );
}
