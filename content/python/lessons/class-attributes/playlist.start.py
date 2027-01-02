class Playlist:
    created = 0
    songs = []

    def __init__(self, name):
        self.name = name
        self.created += 1

    def add(self, song):
        self.songs.append(song)
