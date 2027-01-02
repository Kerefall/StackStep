SELECT name,
       salary / 1000.0 AS salary_k,
       CASE department
         WHEN 'Продажи' THEN salary * 0.15
         WHEN 'Склад' THEN salary * 0.10
         ELSE 0
       END AS bonus
FROM employees;
