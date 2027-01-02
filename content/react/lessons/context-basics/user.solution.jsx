import { createContext, useContext } from "react";

const UserContext = createContext(null);

function UserMenu() {
  const user = useContext(UserContext);
  if (!user) return <p>Вы не вошли</p>;
  return <p>Вы вошли как {user.name}</p>;
}

function Header() {
  return <header><UserMenu /></header>;
}

function Page() {
  return <main><Header /></main>;
}

export default function App({ user }) {
  return (
    <UserContext value={user}>
      <Page />
    </UserContext>
  );
}

export function Preview() {
  return <App user={{ name: "Анна" }} />;
}
