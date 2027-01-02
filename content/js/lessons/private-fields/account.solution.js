class Account {
  #balance = 0;

  get balance() {
    return this.#balance;
  }

  deposit(sum) {
    this.#check(sum);
    this.#balance += sum;
  }

  withdraw(sum) {
    this.#check(sum);
    if (sum > this.#balance) throw new Error('Недостаточно средств');
    this.#balance -= sum;
  }

  #check(sum) {
    if (!(sum > 0)) throw new RangeError('Сумма должна быть больше нуля');
  }
}
