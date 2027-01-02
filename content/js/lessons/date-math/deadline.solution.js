function getReturnInfo(takenOn, days, today) {
  const DAY = 24 * 60 * 60 * 1000;
  const due = new Date(takenOn);
  due.setUTCDate(due.getUTCDate() + days);
  const late = (new Date(today) - due) / DAY;
  return {
    due: due.toISOString().slice(0, 10),
    overdue: Math.max(0, late),
  };
}
