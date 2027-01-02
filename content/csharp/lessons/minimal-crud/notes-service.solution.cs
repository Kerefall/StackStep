public record Note(int Id, string Text);

public class NoteService
{
    private readonly Dictionary<int, Note> notes = new();
    private int lastId;

    public (int Status, Note? Note) Create(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return (400, null);
        }
        var note = new Note(++lastId, text);
        notes[note.Id] = note;
        return (201, note);
    }

    public int Update(int id, string text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return 400;
        }
        if (!notes.ContainsKey(id))
        {
            return 404;
        }
        notes[id] = new Note(id, text);
        return 200;
    }

    public int Delete(int id) => notes.Remove(id) ? 204 : 404;

    public Note? Get(int id) => notes.GetValueOrDefault(id);
}
