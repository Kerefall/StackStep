SELECT title, duration_min / 60, duration_min % 60
FROM shows
WHERE kind = 'movie';
