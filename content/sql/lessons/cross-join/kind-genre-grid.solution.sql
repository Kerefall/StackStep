SELECT k.kind, g.genre
FROM (SELECT DISTINCT kind FROM shows) AS k
CROSS JOIN (SELECT DISTINCT genre FROM shows) AS g
ORDER BY k.kind, g.genre;
