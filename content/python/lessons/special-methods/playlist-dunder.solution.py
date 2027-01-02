class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __contains__(self, song):
        return song in self.songs

    def __getitem__(self, index):
        return self.songs[index]

    def __add__(self, other):
        return Playlist(self.songs + other.songs)

    def __repr__(self):
        return f"Playlist({len(self)})"
