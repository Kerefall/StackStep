public record Debt(string Email, DateOnly Due);

public interface ISender
{
    void Send(string email, string text);
}

public class Reminder(ISender sender, DateOnly today)
{
    public int Run(List<Debt> debts)
    {
        int sent = 0;
        foreach (Debt debt in debts)
        {
            int late = today.DayNumber - debt.Due.DayNumber;
            if (late > 0)
            {
                sender.Send(debt.Email, $"Просрочено дней: {late}");
                sent++;
            }
        }
        return sent;
    }
}
