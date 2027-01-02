import { useForm } from "react-hook-form";

export default function Contact({ onSend }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: "", message: "" },
  });

  return (
    <form onSubmit={handleSubmit((data) => onSend(data))}>
      <label>Имя <input {...register("name", { required: "Введите имя" })} /></label>
      {errors.name && <p role="alert">{errors.name.message}</p>}
      <label>
        Сообщение{" "}
        <textarea
          {...register("message", {
            required: "Введите сообщение",
            minLength: { value: 10, message: "Минимум 10 символов" },
          })}
        />
      </label>
      {errors.message && <p role="alert">{errors.message.message}</p>}
      <button>Отправить</button>
    </form>
  );
}

export function Preview() {
  return <Contact onSend={(data) => console.log(data.name, data.message)} />;
}
