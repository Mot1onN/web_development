namespace FunFinder.Web.Features.Selection;

internal sealed record ActivityDirection(
    string Slug, string Title, string Description, string Symbol, string QuestionnaireDescription)
{
    public static IReadOnlyList<ActivityDirection> All { get; } = Array.AsReadOnly<ActivityDirection>(
    [
        new("food", "Покушать", "Кафе, рестораны и кофейни", "♨", "Подберите заведение в Челябинске"),
        new("fun", "Поразвлечься", "Картинг, боулинг и бильярд", "✦", "Подберите развлечение в Челябинске"),
        new("walk", "Погулять", "Парки, скверы и набережные", "⌁", "Подберите место для прогулки в Челябинске")
    ]);

    public static string NormalizeCategorySlug(string value)
    {
        var slug = value.Trim().ToLowerInvariant();
        return slug == "fun" ? "entertainment" : slug;
    }
}
