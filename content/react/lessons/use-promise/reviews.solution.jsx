import { Suspense, use } from "react";

function Reviews({ reviewsPromise }) {
  const reviews = use(reviewsPromise);
  if (reviews.length === 0) return <p>Отзывов нет</p>;
  return (
    <ul>
      {reviews.map((review) => <li key={review.id}>{review.text}</li>)}
    </ul>
  );
}

export default function ReviewsSection({ reviewsPromise }) {
  return (
    <section>
      <h2>Отзывы</h2>
      <Suspense fallback={<p>Загружаем отзывы…</p>}>
        <Reviews reviewsPromise={reviewsPromise} />
      </Suspense>
    </section>
  );
}

const sample = new Promise((resolve) => {
  setTimeout(() => resolve([{ id: 1, text: "Отличный курс" }]), 800);
});

export function Preview() {
  return <ReviewsSection reviewsPromise={sample} />;
}
