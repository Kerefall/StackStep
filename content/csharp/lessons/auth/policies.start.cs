public record User(int Id, string Role);

public static class Access
{
    public static int Check(User? user, string? role, bool ownerOnly, int ownerId)
    {
        return 200;
    }
}
