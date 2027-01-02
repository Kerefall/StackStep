import { useActionState } from "react";

export default function Promo({ check }) {
  return (
    <form>
      <label>Промокод <input name="code" /></label>
      <button>Применить</button>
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
