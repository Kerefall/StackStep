export const currentYear = 2026;
export const person = {
  firstName: "Ольга",
  lastName: "Ким",
  since: 2019,
  email: "olga@example.com",
};

function Contacts() {
  return <a href={`mailto:${person.email}`}>{person.email}</a>;
}

export default function BusinessCard() {
  return (
    <section>
      <h1>{person.firstName} {person.lastName}</h1>
      <p>Опыт: {currentYear - person.since} лет</p>
      <Contacts />
    </section>
  );
}
