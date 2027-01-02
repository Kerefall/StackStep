DELETE FROM views
WHERE id NOT IN (
  SELECT MIN(id)
  FROM views
  GROUP BY user_id, show_id, watched_on, minutes
);
