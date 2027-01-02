function addSkill(profile, skill) {
  const { work } = profile;
  if (work.skills.includes(skill)) return profile;
  return {
    ...profile,
    work: { ...work, skills: [...work.skills, skill] },
  };
}
