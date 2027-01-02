public static class Http
{
    public static int Status(string method, bool exists, bool valid) => method switch
    {
        "GET" => 200,
        _ => 405
    };
}
