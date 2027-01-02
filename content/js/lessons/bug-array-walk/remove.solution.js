function removeFinished(tasks) {
  return tasks.filter(task => !task.done);
}
