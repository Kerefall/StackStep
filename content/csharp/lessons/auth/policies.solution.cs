public record User(int Id, string Role);

public static class Access
{
    public static int Check(User? user, string? role, bool ownerOnly, int ownerId)
    {
        if (user == null)
        {
            return 401;
        }
        if (user.Role == "admin")
        {
            return 200;
        }
        if (role != null && user.Role != role)
        {
            return 403;
        }
        if (ownerOnly && user.Id != ownerId)
        {
            return 403;
        }
        return 200;
    }
}
