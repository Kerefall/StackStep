function withRole(Component, role) {
  return function WithRole(props) {
    if (props.user?.role !== role) return <p>Нет доступа</p>;
    return <Component {...props} />;
  };
}

function Report({ title, user }) {
  return <h2>{title}: {user.name}</h2>;
}

const AdminReport = withRole(Report, "admin");

export default function App() {
  return <AdminReport title="Отчёт" user={{ name: "Анна", role: "admin" }} />;
}
