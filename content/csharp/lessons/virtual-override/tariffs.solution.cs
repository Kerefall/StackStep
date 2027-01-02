public class Ride
{
    public virtual int Cost(int km) => 100 + km * 20;
}

public class NightRide : Ride
{
    public override int Cost(int km) => base.Cost(km) * 3 / 2;
}

public class FixedRide(int price) : Ride
{
    public override int Cost(int km) => price;
}
