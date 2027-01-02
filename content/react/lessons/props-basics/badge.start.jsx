export default function CourseCard() {
  return (
    <article>
      <h3>Название</h3>
      <p>Уроков: 0</p>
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
