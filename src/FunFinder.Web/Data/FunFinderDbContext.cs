using FunFinder.Web.Models;
using Microsoft.EntityFrameworkCore;

namespace FunFinder.Web.Data;

public sealed class FunFinderDbContext(DbContextOptions<FunFinderDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<Answer> Answers => Set<Answer>();
    public DbSet<Place> Places => Set<Place>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>(category =>
        {
            category.HasIndex(item => item.Slug).IsUnique();
            category.HasData(
                new Category { Id = 1, Slug = "food", Name = "Покушать" },
                new Category { Id = 2, Slug = "entertainment", Name = "Поразвлечься" },
                new Category { Id = 3, Slug = "walk", Name = "Погулять" });
        });

        modelBuilder.Entity<Question>()
            .HasIndex(question => new { question.CategoryId, question.SortOrder });

        modelBuilder.Entity<Answer>()
            .HasIndex(answer => new { answer.QuestionId, answer.SortOrder });

        modelBuilder.Entity<Place>()
            .HasMany(place => place.Answers)
            .WithMany(answer => answer.Places)
            .UsingEntity("PlaceAnswers");
    }
}
