function newForm(template, name) {
  const form = { ...template };
  form.owner.name = name;
  return form;
}
