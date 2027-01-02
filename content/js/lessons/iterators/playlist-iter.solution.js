class Playlist {
  #songs;
  constructor(songs) {
    this.#songs = songs;
  }
  [Symbol.iterator]() {
    return this.#songs[Symbol.iterator]();
  }
}
