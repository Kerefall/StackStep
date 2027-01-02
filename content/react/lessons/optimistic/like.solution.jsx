import { startTransition, useOptimistic, useState } from "react";

export default function LikeButton({ initialLikes, sendLike }) {
  const [likes, setLikes] = useState(initialLikes);
  const [error, setError] = useState(null);
  const [shownLikes, addLike] = useOptimistic(likes, (current) => current + 1);

  function handleClick() {
    startTransition(async () => {
      addLike();
      try {
        const next = await sendLike();
        startTransition(() => {
          setLikes(next);
          setError(null);
        });
      } catch {
        startTransition(() => setError("Не получилось"));
      }
    });
  }

  return (
    <div>
      <button onClick={handleClick}>Нравится: {shownLikes}</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

let serverLikes = 5;
const fakeLike = () => new Promise((resolve) => setTimeout(() => resolve(++serverLikes), 800));

export function Preview() {
  return <LikeButton initialLikes={5} sendLike={fakeLike} />;
}
