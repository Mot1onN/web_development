namespace FunFinder.Web.Models;

public sealed class Answer
{
    public int Id { get; set; }
    public int QuestionId { get; set; }
    public Question Question { get; set; } = null!;
    public required string Text { get; set; }
    public int SortOrder { get; set; }
    public bool IsNeutral { get; set; }
    public ICollection<Place> Places { get; } = new List<Place>();
}
