function loadCity(id, loadUser, done) {
  loadUser(id, (error, user) => done(null, user.city));
}
