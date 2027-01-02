public abstract class Wallet(int balance)
{
    public int Balance { get; private set; } = balance;

    protected abstract int Fee(int sum);

    public bool Pay(int sum) => false;
}

public class CardWallet(int balance) : Wallet(balance)
{
    protected override int Fee(int sum) => 0;
}

public class CryptoWallet(int balance) : Wallet(balance)
{
    protected override int Fee(int sum) => 0;
}
