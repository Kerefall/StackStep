import { useActionState } from "react";

export default function ProfileForm({ profile, save }) {
  return (
    <form>
      <label>Имя <input name="name" defaultValue={profile.name} /></label>
      <label>Город <input name="city" defaultValue={profile.city} /></label>
      <button>Сохранить</button>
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
