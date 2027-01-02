CREATE TABLE favorites (
  user_id INTEGER NOT NULL,
  show_id INTEGER NOT NULL,
  added_on TEXT NOT NULL,
  PRIMARY KEY (user_id, show_id)
);
