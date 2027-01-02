class ExpenseStore {
  #items = [];
  #listeners = new Set();

  get items() {
    return [...this.#items];
  }

  add(expense) {
    this.#items = [...this.#items, expense];
    for (const listener of [...this.#listeners]) listener(this.items);
  }

  subscribe(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  }
}
