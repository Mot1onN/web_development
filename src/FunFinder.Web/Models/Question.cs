namespace FunFinder.Web.Models;

public sealed class Question
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public required string Text { get; set; }
    public string? SummaryLabel { get; set; }
    public int SortOrder { get; set; }
    public ICollection<Answer> Answers { get; } = new List<Answer>();
}
