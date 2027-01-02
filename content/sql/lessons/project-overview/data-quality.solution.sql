SELECT
  (SELECT COUNT(*)
   FROM views AS v
   JOIN shows AS s ON s.id = v.show_id
   WHERE v.minutes > s.duration_min) AS too_long,
  (SELECT COUNT(*)
   FROM views AS v
   JOIN users AS u ON u.id = v.user_id
   WHERE v.watched_on < u.signup_date) AS too_early,
  (SELECT COUNT(*)
   FROM (SELECT user_id, show_id, watched_on
         FROM views
         GROUP BY user_id, show_id, watched_on
         HAVING COUNT(*) > 1) AS d) AS duplicates;
