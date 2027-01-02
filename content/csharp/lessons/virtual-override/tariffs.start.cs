public class Ride
{
    public virtual int Cost(int km) => 100 + km * 20;
}

public class NightRide : Ride
{
}

public class FixedRide(int price) : Ride
{
    public int Price => price;
}
