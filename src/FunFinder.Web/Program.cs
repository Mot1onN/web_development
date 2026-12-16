using FunFinder.Web.Components;
using FunFinder.Web.Data;
using FunFinder.Web.Data.Seeding;
using FunFinder.Web.Features.Recommendations;
using FunFinder.Web.Features.Selection;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("FunFinder")
    ?? throw new InvalidOperationException("The FunFinder connection string is missing.");

builder.Services.AddDbContextFactory<FunFinderDbContext>(options =>
    options.UseSqlite(connectionString)
        .UseSeeding((context, _) => DemoDataSeeder.Seed((FunFinderDbContext)context))
        .UseAsyncSeeding((context, _, cancellationToken) =>
            DemoDataSeeder.SeedAsync((FunFinderDbContext)context, cancellationToken)));
builder.Services.AddScoped<PlaceRecommendationService>();
builder.Services.AddScoped<QuestionnaireService>();

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);

app.UseAntiforgery();

app.MapPost("/api/recommendations", PlaceRecommendationEndpoint.HandleAsync);
app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.Run();
