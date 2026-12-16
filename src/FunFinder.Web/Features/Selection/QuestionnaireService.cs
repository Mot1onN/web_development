using FunFinder.Web.Data;
using Microsoft.EntityFrameworkCore;

namespace FunFinder.Web.Features.Selection;

internal sealed class QuestionnaireService(IDbContextFactory<FunFinderDbContext> contextFactory)
{
    public async Task<IReadOnlyList<QuestionnaireQuestion>> LoadAsync(
        string directionSlug, CancellationToken cancellationToken)
    {
        var slug = ActivityDirection.NormalizeCategorySlug(directionSlug);
        await using var db = await contextFactory.CreateDbContextAsync(cancellationToken);

        return await db.Questions
            .Where(question => question.Category.Slug == slug && question.Answers.Any())
            .OrderBy(question => question.SortOrder)
            .ThenBy(question => question.Id)
            .Select(question => new QuestionnaireQuestion(
                question.Text,
                question.SummaryLabel,
                question.Answers.OrderBy(answer => answer.SortOrder).ThenBy(answer => answer.Id)
                    .Select(answer => new QuestionnaireOption(answer.Id, answer.Text))
                    .ToArray()))
            .ToListAsync(cancellationToken);
    }
}

internal sealed record QuestionnaireQuestion(string Prompt, string? Label, QuestionnaireOption[] Options)
{
    public string SummaryLabel => string.IsNullOrWhiteSpace(Label) ? Prompt : Label;
}

internal sealed record QuestionnaireOption(int Id, string Text);
