function moveTo(person, city) {
  return { ...person, address: { ...person.address, city } };
}
