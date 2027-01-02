import { startTransition, useOptimistic, useState } from "react";

export default function LikeButton({ initialLikes, sendLike }) {
  const [likes, setLikes] = useState(initialLikes);
  const [error, setError] = useState(null);

  function handleClick() {
    startTransition(async () => {
      const next = await sendLike();
      startTransition(() => setLikes(next));
    });
  }

  return (
    <div>
      <button onClick={handleClick}>Нравится: {likes}</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

let serverLikes = 5;
const fakeLike = () => new Promise((resolve) => setTimeout(() => resolve(++serverLikes), 800));

export function Preview() {
  return <LikeButton initialLikes={5} sendLike={fakeLike} />;
}
