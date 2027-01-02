SELECT k.kind, g.genre
FROM (SELECT DISTINCT kind FROM shows) AS k
JOIN (SELECT DISTINCT kind, genre FROM shows) AS g ON g.kind = k.kind
ORDER BY k.kind, g.genre;
