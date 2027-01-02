import { useFormStatus } from "react-dom";

function SubmitButton({ children }) {
  return <button>{children}</button>;
}

export default function Invite({ invite }) {
  return (
    <form action={invite}>
      <label>Почта <input name="email" /></label>
      <button>Пригласить</button>
    </form>
  );
}

const fakeInvite = () => new Promise((resolve) => setTimeout(resolve, 800));

export function Preview() {
  return <Invite invite={fakeInvite} />;
}
