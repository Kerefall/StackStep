import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z
  .object({
    password: z.string().min(8, "Минимум 8 символов"),
    repeat: z.string(),
  })
  .refine((data) => data.password === data.repeat, {
    path: ["repeat"],
    message: "Пароли не совпадают",
  });

export default function PasswordForm({ onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: "", repeat: "" },
  });

  return (
    <form onSubmit={handleSubmit((data) => onSave(data.password))}>
      <label>Новый пароль <input type="password" {...register("password")} /></label>
      {errors.password && <p role="alert">{errors.password.message}</p>}
      <label>Повторите пароль <input type="password" {...register("repeat")} /></label>
      {errors.repeat && <p role="alert">{errors.repeat.message}</p>}
      <button>Сохранить</button>
    </form>
  );
}

export function Preview() {
  return <PasswordForm onSave={() => console.log("Пароль изменён")} />;
}
