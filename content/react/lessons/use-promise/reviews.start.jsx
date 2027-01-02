import { Suspense, use } from "react";

function Reviews({ reviewsPromise }) {
  return null;
}

export default function ReviewsSection({ reviewsPromise }) {
  return (
    <section>
      <h2>Отзывы</h2>
    </section>
  );
}

const sample = new Promise((resolve) => {
  setTimeout(() => resolve([{ id: 1, text: "Отличный курс" }]), 800);
});

export function Preview() {
  return <ReviewsSection reviewsPromise={sample} />;
}
