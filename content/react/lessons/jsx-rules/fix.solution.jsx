export default function EmailField() {
  return (
    <>
      <label htmlFor="email">Почта</label>
      <input id="email" type="email" />
      <p className="note">Мы не рассылаем рекламу</p>
    </>
  );
}
