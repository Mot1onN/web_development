using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FunFinder.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class QuestionnaireAnswerMetadata : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SummaryLabel",
                table: "Questions",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsNeutral",
                table: "Answers",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SummaryLabel",
                table: "Questions");

            migrationBuilder.DropColumn(
                name: "IsNeutral",
                table: "Answers");
        }
    }
}
