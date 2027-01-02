class LimitedCache {
  #items = new Map();
  #limit;

  constructor(limit) {
    this.#limit = limit;
  }

  set(key, value) {
    this.#items.set(key, value);
    if (this.#items.size > this.#limit) {
      const [oldest] = this.#items.keys();
      this.#items.delete(oldest);
    }
  }

  get(key) {
    return this.#items.get(key);
  }

  has(key) {
    return this.#items.has(key);
  }

  get size() {
    return this.#items.size;
  }
}
