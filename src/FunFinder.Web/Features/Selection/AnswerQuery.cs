using System.Globalization;
using Microsoft.AspNetCore.WebUtilities;

namespace FunFinder.Web.Features.Selection;

internal static class AnswerQuery
{
    public const string ParameterName = "answerId";

    public static string AddTo(string path, IEnumerable<int> ids) => QueryHelpers.AddQueryString(
        path, ids.Select(id => new KeyValuePair<string, string?>(
            ParameterName, id.ToString(CultureInfo.InvariantCulture))));

    public static int[]? Parse(string[]? values)
    {
        if (values is null)
        {
            return [];
        }

        var ids = new int[values.Length];
        for (var index = 0; index < values.Length; index++)
        {
            if (!int.TryParse(values[index], NumberStyles.None, CultureInfo.InvariantCulture, out ids[index]))
            {
                return null;
            }
        }

        return ids;
    }
}
