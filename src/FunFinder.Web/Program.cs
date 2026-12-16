using FunFinder.Web.Components;
using FunFinder.Web.Data;
using FunFinder.Web.Features.Recommendations;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("FunFinder")
    ?? throw new InvalidOperationException("The FunFinder connection string is missing.");

builder.Services.AddDbContextFactory<FunFinderDbContext>(options =>
    options.UseSqlite(connectionString));
builder.Services.AddScoped<PlaceRecommendationService>();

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
