import { useForm } from "react-hook-form";

export default function Contact({ onSend }) {
  const { register, handleSubmit, formState: { errors } } = useForm();

  return (
    <form>
      <label>Имя <input /></label>
      <label>Сообщение <textarea /></label>
      <button>Отправить</button>
    </form>
  );
}

export function Preview() {
  return <Contact onSend={(data) => console.log(data.name, data.message)} />;
}
