function parseLater(text, done) {
  setTimeout(() => {
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      done(error);
      return;
    }
    done(null, data);
  }, 0);
}
