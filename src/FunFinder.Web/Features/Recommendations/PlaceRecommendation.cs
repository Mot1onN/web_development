using System.Text.Json.Serialization;

namespace FunFinder.Web.Features.Recommendations;

internal sealed record PlaceRecommendation(
    int Id,
    string Name,
    string Category,
    string Description,
    string Address)
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public IReadOnlyList<UnmatchedAnswer>? UnmatchedAnswers { get; init; }
}

internal sealed record UnmatchedAnswer(string Question, string Answer);

internal sealed record PlaceRecommendationResult(
    IReadOnlyList<PlaceRecommendation> Places,
    IDictionary<string, string[]>? Errors = null)
{
    public bool HasAlternatives => Places.Any(place => place.UnmatchedAnswers is { Count: > 0 });

    public static PlaceRecommendationResult Invalid(string field, string message) =>
        new([], new Dictionary<string, string[]> { [field] = [message] });
}
