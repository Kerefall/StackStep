import { useActionState } from "react";

export default function Promo({ check }) {
  const [state, submit, isPending] = useActionState(async (previous, formData) => {
    const code = formData.get("code");
    const result = await check(code);
    return { ...result, code };
  }, null);

  return (
    <form action={submit}>
      <label>Промокод <input name="code" /></label>
      <button disabled={isPending}>{isPending ? "Проверяем…" : "Применить"}</button>
      {state?.ok && <p>Скидка {state.discount}%</p>}
      {state && !state.ok && <p role="alert">Код {state.code} не подходит</p>}
    </form>
  );
}

async function fakeCheck(code) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return code === "STEP" ? { ok: true, discount: 10 } : { ok: false };
}

export function Preview() {
  return <Promo check={fakeCheck} />;
}
