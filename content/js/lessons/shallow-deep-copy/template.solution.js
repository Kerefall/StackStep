function newForm(template, name) {
  const form = structuredClone(template);
  form.owner.name = name;
  return form;
}
