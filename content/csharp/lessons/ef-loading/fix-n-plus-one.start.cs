public record Customer(int Id, string Name);
public record Order(int Id, int CustomerId);

public class Db(List<Customer> customers, List<Order> orders)
{
    public int Queries { get; private set; }

    public List<Order> Orders()
    {
        Queries++;
        return orders;
    }

    public Customer CustomerById(int id)
    {
        Queries++;
        return customers.First(c => c.Id == id);
    }

    public List<Customer> CustomersByIds(IEnumerable<int> ids)
    {
        Queries++;
        var wanted = ids.ToHashSet();
        return customers.Where(c => wanted.Contains(c.Id)).ToList();
    }
}

public static class Report
{
    public static List<string> Lines(Db db)
    {
        return db.Orders()
            .Select(o => $"№{o.Id} {db.CustomerById(o.CustomerId).Name}")
            .ToList();
    }
}
