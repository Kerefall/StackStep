public record Debt(string Email, DateOnly Due);

public interface ISender
{
    void Send(string email, string text);
}

public class Reminder(ISender sender, DateOnly today)
{
    public int Run(List<Debt> debts)
    {
        sender.Send("test", $"{today.DayNumber}");
        return 0;
    }
}
