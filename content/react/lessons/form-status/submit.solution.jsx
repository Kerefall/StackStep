import { useFormStatus } from "react-dom";

function SubmitButton({ children, pendingText = "Подождите…" }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? pendingText : children}</button>;
}

export default function Invite({ invite }) {
  return (
    <form action={invite}>
      <label>Почта <input name="email" /></label>
      <SubmitButton pendingText="Приглашаем…">Пригласить</SubmitButton>
    </form>
  );
}

const fakeInvite = () => new Promise((resolve) => setTimeout(resolve, 800));

export function Preview() {
  return <Invite invite={fakeInvite} />;
}
