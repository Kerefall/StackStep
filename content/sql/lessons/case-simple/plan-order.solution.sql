SELECT name, plan
FROM users
ORDER BY CASE plan
           WHEN 'premium' THEN 1
           WHEN 'basic' THEN 2
           ELSE 3
         END, name;
