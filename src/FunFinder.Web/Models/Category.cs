namespace FunFinder.Web.Models;

public sealed class Category
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public ICollection<Question> Questions { get; } = new List<Question>();
    public ICollection<Place> Places { get; } = new List<Place>();
}
