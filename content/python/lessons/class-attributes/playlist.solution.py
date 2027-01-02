class Playlist:
    created = 0

    def __init__(self, name):
        self.name = name
        self.songs = []
        Playlist.created += 1

    def add(self, song):
        self.songs.append(song)
