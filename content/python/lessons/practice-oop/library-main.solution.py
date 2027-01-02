class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.available = True


class Library:
    def __init__(self):
        self._books = []

    def __len__(self):
        return len(self._books)

    def add(self, book):
        self._books.append(book)

    def find(self, author):
        return sorted(b.title for b in self._books if b.author == author)

    def take(self, title):
        for book in self._books:
            if book.title == title and book.available:
                book.available = False
                return book
        raise LookupError(f"нет доступной книги «{title}»")
