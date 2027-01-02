public abstract class Wallet(int balance)
{
    public int Balance { get; private set; } = balance;

    protected abstract int Fee(int sum);

    public bool Pay(int sum)
    {
        if (sum <= 0)
        {
            return false;
        }
        int total = sum + Fee(sum);
        if (total > Balance)
        {
            return false;
        }
        Balance -= total;
        return true;
    }
}

public class CardWallet(int balance) : Wallet(balance)
{
    protected override int Fee(int sum) => 0;
}

public class CryptoWallet(int balance) : Wallet(balance)
{
    protected override int Fee(int sum) => Math.Max(5, sum * 2 / 100);
}
