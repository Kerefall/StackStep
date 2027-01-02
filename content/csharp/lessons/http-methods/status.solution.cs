public static class Http
{
    public static int Status(string method, bool exists, bool valid) => (method, exists, valid) switch
    {
        ("GET", true, _) => 200,
        ("DELETE", true, _) => 204,
        ("GET" or "DELETE", false, _) => 404,
        ("POST" or "PUT", _, false) => 400,
        ("POST", true, _) => 409,
        ("POST", false, _) => 201,
        ("PUT", false, _) => 404,
        ("PUT", true, _) => 200,
        _ => 405
    };
}
