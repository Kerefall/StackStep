import { useState } from "react";

export default function Likes() {
  const [likes, setLikes] = useState(0);

  function addFive() {
    for (let i = 0; i < 5; i++) setLikes((n) => n + 1);
  }

  function addLater() {
    setTimeout(() => setLikes((n) => n + 1), 50);
  }

  return (
    <div>
      <p>Нравится: {likes}</p>
      <button onClick={() => setLikes(likes + 1)}>+1</button>
      <button onClick={addFive}>+5</button>
      <button onClick={addLater}>+1 позже</button>
    </div>
  );
}
