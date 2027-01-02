function UserMenu({ user }) {
  return <p>Вы вошли как {user.name}</p>;
}

function Header({ user }) {
  return <header><UserMenu user={user} /></header>;
}

function Page({ user }) {
  return <main><Header user={user} /></main>;
}

export default function App({ user }) {
  return <Page user={user} />;
}

export function Preview() {
  return <App user={{ name: "Анна" }} />;
}
