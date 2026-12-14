using Microsoft.AspNetCore.Http.HttpResults;

namespace FunFinder.Web.Features.Recommendations;

internal static class PlaceRecommendationEndpoint
{
    public static async Task<Results<Ok<IReadOnlyList<PlaceRecommendation>>, ValidationProblem>> HandleAsync(
        PlaceRecommendationRequest request,
        PlaceRecommendationService service,
        CancellationToken cancellationToken)
    {
        var result = await service.FindAsync(request.CategorySlug, request.AnswerIds, cancellationToken);

        return result.Errors is { } errors
            ? TypedResults.ValidationProblem(errors)
            : TypedResults.Ok(result.Places);
    }
}

internal sealed record PlaceRecommendationRequest(string? CategorySlug, int[]? AnswerIds);
