using FunFinder.Web.Models;
using Microsoft.EntityFrameworkCore;
using static FunFinder.Web.Data.Seeding.DemoCatalog;

namespace FunFinder.Web.Data.Seeding;

internal static class DemoDataSeeder
{
    private const string AddressPrefix = "Челябинск, тестовый адрес ";

    public static void Seed(FunFinderDbContext db)
    {
        if (db.Database.GetPendingMigrations().Any())
        {
            return;
        }

        AddMissingData(LoadCategories(db).ToList());
        db.SaveChanges();
    }

    public static async Task SeedAsync(FunFinderDbContext db, CancellationToken cancellationToken)
    {
        if ((await db.Database.GetPendingMigrationsAsync(cancellationToken)).Any())
        {
            return;
        }

        AddMissingData(await LoadCategories(db).ToListAsync(cancellationToken));
        await db.SaveChangesAsync(cancellationToken);
    }

    private static IQueryable<Category> LoadCategories(FunFinderDbContext db)
    {
        var slugs = Categories.Select(sample => sample.Slug).ToArray();

        return db.Categories
            .Where(category => slugs.Contains(category.Slug))
            .Include(category => category.Questions)
                .ThenInclude(question => question.Answers)
            .Include(category => category.Places.Where(place => place.Address.StartsWith(AddressPrefix)))
                .ThenInclude(place => place.Answers)
            .AsSplitQuery();
    }

    private static void AddMissingData(IReadOnlyCollection<Category> categories)
    {
        foreach (var sample in Categories)
        {
            var category = categories.Single(item => item.Slug == sample.Slug);
            var answers = AddQuestions(category, sample.Questions);
            AddPlaces(category, sample.Places, answers);
        }
    }

    private static Dictionary<(QuestionSample Question, string Text), Answer> AddQuestions(
        Category category, IReadOnlyList<QuestionSample> samples)
    {
        var answers = new Dictionary<(QuestionSample, string), Answer>();

        for (var questionIndex = 0; questionIndex < samples.Count; questionIndex++)
        {
            var sample = samples[questionIndex];
            var question = category.Questions.Where(item => item.Text == sample.Prompt).MinBy(item => item.Id);
            if (question is null)
            {
                question = new Question { Text = sample.Prompt, SortOrder = questionIndex + 1 };
                category.Questions.Add(question);
            }
            question.SummaryLabel ??= sample.Label;

            var options = sample.NeutralOption is { } neutralOption
                ? sample.Options.Append(neutralOption)
                : sample.Options;
            var answerOrder = 0;
            foreach (var text in options)
            {
                answerOrder++;
                var answer = question.Answers.Where(item => item.Text == text).MinBy(item => item.Id);
                if (answer is null)
                {
                    answer = new Answer { Text = text, SortOrder = answerOrder };
                    question.Answers.Add(answer);
                }

                if (text == sample.NeutralOption)
                {
                    answer.IsNeutral = true;
                }

                answers.Add((sample, text), answer);
            }
        }

        return answers;
    }

    private static void AddPlaces(
        Category category,
        IReadOnlyList<PlaceSample> samples,
        IReadOnlyDictionary<(QuestionSample Question, string Text), Answer> answers)
    {
        foreach (var sample in samples)
        {
            var address = $"{AddressPrefix}{sample.Number}";
            var place = category.Places.Where(item => item.Address == address).MinBy(item => item.Id);

            if (place is null)
            {
                place = new Place { Name = sample.Name, Address = address, Description = sample.Description };
                category.Places.Add(place);
            }

            foreach (var match in sample.Matches)
            {
                foreach (var text in match.Options)
                {
                    var answer = answers[(match.Question, text)];
                    if (!place.Answers.Contains(answer))
                    {
                        place.Answers.Add(answer);
                    }
                }
            }
        }
    }
}
