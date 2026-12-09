namespace FunFinder.Web.Models;

public sealed class Place
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public required string Name { get; set; }
    public required string Description { get; set; }
    public required string Address { get; set; }
    public ICollection<Answer> Answers { get; } = new List<Answer>();
}
