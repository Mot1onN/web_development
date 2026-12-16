using FunFinder.Web.Data;
using Microsoft.EntityFrameworkCore;

namespace FunFinder.Web.Features.Recommendations;

internal sealed class PlaceRecommendationService(IDbContextFactory<FunFinderDbContext> contextFactory)
{
    public async Task<PlaceRecommendationResult> FindAsync(
        string? categorySlug,
        int[]? answerIds,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(categorySlug))
        {
            return PlaceRecommendationResult.Invalid("categorySlug", "Укажите категорию.");
        }

        if (answerIds is null || answerIds.Any(id => id <= 0))
        {
            return PlaceRecommendationResult.Invalid("answerIds", "Укажите массив положительных идентификаторов ответов.");
        }

        var slug = categorySlug.Trim().ToLowerInvariant();
        if (slug == "fun")
        {
            slug = "entertainment";
        }

        await using var db = await contextFactory.CreateDbContextAsync(cancellationToken);
        var category = await db.Categories
            .Where(item => item.Slug == slug)
            .Select(item => new { item.Id, item.Name })
            .SingleOrDefaultAsync(cancellationToken);

        if (category is null)
        {
            return PlaceRecommendationResult.Invalid("categorySlug", "Категория не найдена.");
        }

        var selectedIds = answerIds.Distinct().ToArray();
        SelectedAnswer[] filters = [];

        if (selectedIds.Length > 0)
        {
            var selections = await db.Answers
                .Where(answer => selectedIds.Contains(answer.Id) && answer.Question.CategoryId == category.Id)
                .OrderBy(answer => answer.Question.SortOrder)
                .ThenBy(answer => answer.QuestionId)
                .Select(answer => new SelectedAnswer(
                    answer.Id, answer.QuestionId, answer.Question.Text, answer.Text))
                .ToArrayAsync(cancellationToken);

            if (selections.Length != selectedIds.Length)
            {
                return PlaceRecommendationResult.Invalid("answerIds", "Один или несколько ответов отсутствуют в выбранной категории.");
            }

            if (selections.Select(answer => answer.QuestionId).Distinct().Count() != selectedIds.Length)
            {
                return PlaceRecommendationResult.Invalid("answerIds", "Укажите только один ответ на каждый вопрос.");
            }

            filters = selections;
        }

        var filterIds = filters.Select(answer => answer.Id).ToArray();
        var candidates = await db.Places
            .Where(place => place.CategoryId == category.Id)
            .OrderBy(place => place.Name)
            .ThenBy(place => place.Id)
            .Select(place => new
            {
                Place = new PlaceRecommendation(place.Id, place.Name, category.Name, place.Description, place.Address),
                MatchingIds = place.Answers
                    .Where(answer => filterIds.Contains(answer.Id))
                    .Select(answer => answer.Id)
                    .ToArray()
            })
            .ToListAsync(cancellationToken);

        if (candidates.Count == 0)
        {
            return new PlaceRecommendationResult([]);
        }

        var bestMatchCount = candidates.Max(candidate => candidate.MatchingIds.Length);
        var best = candidates.Where(candidate => candidate.MatchingIds.Length == bestMatchCount);
        if (bestMatchCount == filters.Length)
        {
            return new PlaceRecommendationResult(best.Select(candidate => candidate.Place).ToArray());
        }

        return new PlaceRecommendationResult(best.Select(candidate => candidate.Place with
        {
            UnmatchedAnswers = filters
                .Where(answer => !candidate.MatchingIds.Contains(answer.Id))
                .Select(answer => new UnmatchedAnswer(
                    answer.Prompt, answer.Text))
                .ToArray()
        }).ToArray());
    }

    private sealed record SelectedAnswer(
        int Id, int QuestionId, string Prompt, string Text);
}
