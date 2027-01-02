public class Phone
{
    public int Battery = 100;

    public void Use(int percent)
    {
        Battery -= percent;
        if (Battery < 0)
        {
            Battery = 0;
        }
    }

    public bool IsDead() => Battery == 0;
}
