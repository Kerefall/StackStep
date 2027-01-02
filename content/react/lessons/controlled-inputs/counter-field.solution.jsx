import { useState } from "react";

export default function Comment() {
  const [text, setText] = useState("");
  const [agreed, setAgreed] = useState(false);
  const canSend = text.trim() !== "" && text.length <= 20 && agreed;

  return (
    <div>
      <label htmlFor="comment">Комментарий</label>
      <textarea
        id="comment"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <p>Осталось: {20 - text.length}</p>
      <label>
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
        />{" "}
        Согласен с правилами
      </label>
      <button disabled={!canSend}>Отправить</button>
    </div>
  );
}
