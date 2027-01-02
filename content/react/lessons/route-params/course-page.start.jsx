import { Link, MemoryRouter, Route, Routes, useParams } from "react-router";

const courses = [
  { id: 1, title: "React" },
  { id: 2, title: "SQL" },
];

function CoursePage() {
  return null;
}

export default function CourseSite() {
  return (
    <Routes>
      <Route path="/" element={<ul></ul>} />
    </Routes>
  );
}

export function Preview() {
  return <MemoryRouter><CourseSite /></MemoryRouter>;
}
