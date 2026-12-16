import { DatabaseSync } from "node:sqlite";

export const answers = { bowling: 101, karting: 102, evening: 103, morning: 104 };
export const places = {
    bowling: { name: "Боулинг «Маяк»", address: "Тестовая улица, 1" },
    karting: { name: "Картинг «Вираж»", address: "Тестовая улица, 2" },
    food: { name: "Кафе «Сад»", address: "Тестовая улица, 3" },
};

export function seedResults(databasePath) {
    const database = new DatabaseSync(databasePath);

    try {
        database.exec(`
            BEGIN;
            DELETE FROM Places;
            DELETE FROM Questions WHERE CategoryId = (SELECT Id FROM Categories WHERE Slug = 'entertainment');

            INSERT INTO Questions (Id, CategoryId, Text, SortOrder)
                SELECT 101, Id, 'Вид развлечения', 1 FROM Categories WHERE Slug = 'entertainment';
            INSERT INTO Questions (Id, CategoryId, Text, SortOrder)
                SELECT 102, Id, 'Время', 2 FROM Categories WHERE Slug = 'entertainment';
        `);

        const insertAnswer = database.prepare(
            "INSERT INTO Answers (Id, QuestionId, Text, SortOrder) VALUES (?, ?, ?, ?)",
        );
        insertAnswer.run(answers.bowling, 101, "Боулинг", 1);
        insertAnswer.run(answers.karting, 101, "Картинг", 2);
        insertAnswer.run(answers.evening, 102, "Вечером", 1);
        insertAnswer.run(answers.morning, 102, "Утром", 2);

        const insertPlace = database.prepare(`
            INSERT INTO Places (Id, CategoryId, Name, Description, Address)
                SELECT ?, Id, ?, 'Тестовое место', ? FROM Categories WHERE Slug = ?
        `);
        insertPlace.run(101, places.bowling.name, places.bowling.address, "entertainment");
        insertPlace.run(102, places.karting.name, places.karting.address, "entertainment");
        insertPlace.run(103, places.food.name, places.food.address, "food");

        const matchAnswer = database.prepare("INSERT INTO PlaceAnswers (PlacesId, AnswersId) VALUES (?, ?)");
        matchAnswer.run(101, answers.bowling);
        matchAnswer.run(101, answers.evening);
        matchAnswer.run(102, answers.karting);
        matchAnswer.run(102, answers.morning);
        database.exec("COMMIT");
    } finally {
        database.close();
    }
}
