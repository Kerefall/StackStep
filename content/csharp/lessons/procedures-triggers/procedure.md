**Хранимая процедура** — именованный набор команд внутри базы. Пример для SQL Server:

```sql
CREATE PROCEDURE TransferMoney @From INT, @To INT, @Sum INT AS
BEGIN
    SET XACT_ABORT ON;
    BEGIN TRANSACTION;
    UPDATE accounts SET balance = balance - @Sum WHERE id = @From;
    UPDATE accounts SET balance = balance + @Sum WHERE id = @To;
    COMMIT;
END
```

Вызов: `EXEC TransferMoney @From = 1, @To = 2, @Sum = 500`.

Плюсы: данные не ездят по сети туда и обратно, а право на процедуру можно выдать без доступа к самим таблицам. Минусы: код труднее тестировать, хранить в Git и отлаживать, а при смене базы его придётся переписать.

Поэтому бизнес-правила обычно держат в C#, а процедуры оставляют для массовой обработки и готовых систем.

В каждой базе свой язык: в SQL Server это T-SQL, в PostgreSQL — PL/pgSQL.
