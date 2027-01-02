function withRole(Component, role) {
  return Component;
}

function Report({ title, user }) {
  return <h2>{title}: {user.name}</h2>;
}

const AdminReport = withRole(Report, "admin");

export default function App() {
  return <AdminReport title="Отчёт" user={{ name: "Анна", role: "admin" }} />;
}
