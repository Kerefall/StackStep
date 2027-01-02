export default function CourseCard({ title, lessons }) {
  return (
    <article>
      <h3>{title}</h3>
      <p>Уроков: {lessons}</p>
    </article>
  );
}

export function Preview() {
  return (
    <>
      <CourseCard title="React" lessons={40} />
      <CourseCard title="SQL" lessons={25} />
    </>
  );
}
