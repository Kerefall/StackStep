function loadCity(id, loadUser, done) {
  loadUser(id, (error, user) => {
    if (error) {
      done(error);
      return;
    }
    done(null, user.city ?? 'неизвестно');
  });
}
