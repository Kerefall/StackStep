class Product {
  constructor(name, price) {
    this.name = name;
    this.price = price;
  }
  getPrice() {
    return this.price;
  }
  label() {
    return `${this.name}: ${this.getPrice()}`;
  }
}

class SaleProduct extends Product {
  constructor(name, price, percent) {
    super(name, price);
    this.percent = percent;
  }
  getPrice() {
    const price = super.getPrice();
    return price - price * this.percent / 100;
  }
}
