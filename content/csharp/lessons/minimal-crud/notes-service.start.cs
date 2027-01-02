public record Note(int Id, string Text);

public class NoteService
{
    private readonly Dictionary<int, Note> notes = new();

    public (int Status, Note? Note) Create(string text) => (201, null);

    public int Update(int id, string text) => 200;

    public int Delete(int id) => 204;

    public Note? Get(int id) => null;
}
