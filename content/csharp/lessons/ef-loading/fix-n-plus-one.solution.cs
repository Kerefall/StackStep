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
        List<Order> orders = db.Orders();
        Dictionary<int, Customer> customers = db
            .CustomersByIds(orders.Select(o => o.CustomerId))
            .ToDictionary(c => c.Id);
        return orders
            .Select(o => $"№{o.Id} {customers[o.CustomerId].Name}")
            .ToList();
    }
}
