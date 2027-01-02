import { Link, MemoryRouter, Route, Routes, useParams } from "react-router";

const courses = [
  { id: 1, title: "React" },
  { id: 2, title: "SQL" },
];

function CoursePage() {
  const { id } = useParams();
  const course = courses.find((item) => item.id === Number(id));
  return (
    <>
      {course ? <h1>{course.title}</h1> : <p>Курс не найден</p>}
      <Link to="/">Все курсы</Link>
    </>
  );
}

function CourseList() {
  return (
    <ul>
      {courses.map((course) => (
        <li key={course.id}>
          <Link to={`/courses/${course.id}`}>{course.title}</Link>
        </li>
      ))}
    </ul>
  );
}

export default function CourseSite() {
  return (
    <Routes>
      <Route path="/" element={<CourseList />} />
      <Route path="/courses/:id" element={<CoursePage />} />
    </Routes>
  );
}

export function Preview() {
  return <MemoryRouter><CourseSite /></MemoryRouter>;
}
