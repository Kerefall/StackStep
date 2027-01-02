import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  password: z.string(),
  repeat: z.string(),
});

export default function PasswordForm({ onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { password: "", repeat: "" },
  });

  return (
    <form onSubmit={handleSubmit((data) => onSave(data.password))}>
      <label>Новый пароль <input type="password" {...register("password")} /></label>
      <label>Повторите пароль <input type="password" {...register("repeat")} /></label>
      <button>Сохранить</button>
    </form>
  );
}

export function Preview() {
  return <PasswordForm onSave={() => console.log("Пароль изменён")} />;
}
