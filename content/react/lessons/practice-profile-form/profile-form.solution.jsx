import { useActionState } from "react";

export default function ProfileForm({ profile, save }) {
  const [state, submit, isPending] = useActionState(
    async (previous, formData) => {
      const values = { name: formData.get("name"), city: formData.get("city") };
      if (values.name.trim() === "") return { values, error: "Введите имя" };
      const result = await save(values);
      return result.ok
        ? { values, saved: true }
        : { values, error: result.message };
    },
    { values: profile }
  );

  return (
    <form action={submit}>
      <label>Имя <input name="name" defaultValue={state.values.name} /></label>
      <label>Город <input name="city" defaultValue={state.values.city} /></label>
      <button disabled={isPending}>Сохранить</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.saved && <p>Сохранено</p>}
    </form>
  );
}

async function fakeSave(values) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return values.name === "admin" ? { ok: false, message: "Имя занято" } : { ok: true };
}

export function Preview() {
  return <ProfileForm profile={{ name: "Анна", city: "Тула" }} save={fakeSave} />;
}
