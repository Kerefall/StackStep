function addSkill(profile, skill) {
  const copy = { ...profile };
  copy.work.skills.push(skill);
  return copy;
}
