namespace FunFinder.Web.Data.Seeding;

internal static class DemoCatalog
{
    private static readonly QuestionSample District = new("Район", "В каком районе удобно встретиться?",
        ["Калининский", "Курчатовский", "Ленинский", "Металлургический", "Советский",
         "Тракторозаводский", "Центральный"], NeutralOption: "Любой район");
    private static readonly QuestionSample Company = new("Компания", "С кем идёте?",
        ["Один или одна", "Вдвоём", "С друзьями", "С семьёй"], NeutralOption: "Неважно");

    private static readonly QuestionSample Venue = new("Тип заведения", "Какое заведение предпочитаете?",
        ["Кафе", "Ресторан", "Кофейня", "Фастфуд"], NeutralOption: "Неважно");
    private static readonly QuestionSample Cuisine = new("Кухня", "Какую кухню хочется попробовать?",
        ["Русская", "Итальянская", "Грузинская", "Азиатская"], NeutralOption: "Неважно");
    private static readonly QuestionSample FoodBudget = new("Бюджет", "Какой бюджет на человека?",
        ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"], NeutralOption: "Без ограничений");

    private static readonly QuestionSample Activity = new("Тип развлечения", "Чем хотите заняться?",
        ["Боулинг", "Картинг", "Бильярд", "Кино", "Квест"], NeutralOption: "Любой вариант");
    private static readonly QuestionSample GroupSize = new("Количество человек", "Сколько человек пойдёт?",
        ["Один человек", "Двое", "3–4 человека", "5 и больше"]);
    private static readonly QuestionSample EntertainmentBudget = new("Бюджет на человека", "Какой бюджет на человека?",
        ["До 500 ₽", "До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"], NeutralOption: "Без ограничений");
    private static readonly QuestionSample Time = new("Время", "В какое время дня вам удобно?",
        ["Утром", "Днём", "Вечером"], NeutralOption: "В любое время");

    private static readonly QuestionSample WalkPlace = new("Тип места", "Где хочется погулять?",
        ["Парк или сквер", "Набережная", "Центр города", "Природа за городом"], NeutralOption: "Неважно");
    private static readonly QuestionSample WalkFormat = new("Формат", "Какой формат прогулки подходит?",
        ["Спокойная прогулка", "Активная (велосипед, ролики)", "Познавательная"], NeutralOption: "Неважно");
    private static readonly QuestionSample WalkDuration = new("Длительность", "Сколько времени есть?",
        ["До часа", "1–2 часа", "Полдня", "Целый день"]);

    public static readonly CategorySample[] Categories =
    [
        new("food", [Venue, Cuisine, FoodBudget, District, Company],
        [
            new(101, "Кафе «Медовый двор»", "Кафе с домашними обедами и выпечкой.",
                [new(Venue, ["Кафе"]), new(Cuisine, ["Русская"]),
                 new(FoodBudget, ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(District, ["Центральный"]), new(Company, ["Один или одна", "Вдвоём", "С семьёй"])]),
            new(102, "Ресторан «Тёплый очаг»", "Грузинская кухня и большой стол для компании.",
                [new(Venue, ["Ресторан"]), new(Cuisine, ["Грузинская"]),
                 new(FoodBudget, ["До 2 500 ₽"]), new(District, ["Советский"]),
                 new(Company, ["Вдвоём", "С друзьями", "С семьёй"])]),
            new(103, "Кофейня «Бумажный стакан»", "Эспрессо и итальянские десерты.",
                [new(Venue, ["Кофейня"]), new(Cuisine, ["Итальянская"]),
                 new(FoodBudget, ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(District, ["Калининский"]), new(Company, ["Один или одна", "Вдвоём"])]),
            new(104, "Бистро «Рис и огонь»", "Лапша, блюда из риса и быстрые обеды.",
                [new(Venue, ["Фастфуд"]), new(Cuisine, ["Азиатская"]),
                 new(FoodBudget, ["До 1 500 ₽", "До 2 500 ₽"]),
                 new(District, ["Ленинский"]), new(Company, ["Один или одна", "С друзьями"])]),
            new(105, "Траттория «Веточка базилика»", "Пицца, паста и порции на общий стол.",
                [new(Venue, ["Ресторан"]), new(Cuisine, ["Итальянская"]),
                 new(FoodBudget, ["До 1 500 ₽", "До 2 500 ₽"]), new(District, ["Курчатовский"]),
                 new(Company, ["Вдвоём", "С друзьями", "С семьёй"])]),
            new(106, "Кафе «Печёное яблоко»", "Русские завтраки, обеды и детское меню.",
                [new(Venue, ["Кафе"]), new(Cuisine, ["Русская"]),
                 new(FoodBudget, ["До 1 500 ₽", "До 2 500 ₽"]), new(District, ["Металлургический"]),
                 new(Company, ["Один или одна", "С друзьями", "С семьёй"])]),
            new(107, "Кофейня «Ореховый крем»", "Кофе, сырники и сезонные пироги.",
                [new(Venue, ["Кофейня"]), new(Cuisine, ["Русская"]),
                 new(FoodBudget, ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(District, ["Тракторозаводский"]), new(Company, ["Один или одна", "Вдвоём"])])
        ]),
        new("entertainment", [Activity, GroupSize, EntertainmentBudget, Time, District],
        [
            new(201, "Боулинг «Кегли у маяка»", "Дорожки для игры вдвоём и для больших компаний.",
                [new(Activity, ["Боулинг"]), new(GroupSize, ["Двое", "3–4 человека", "5 и больше"]),
                 new(EntertainmentBudget, ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Днём", "Вечером"]), new(District, ["Центральный"])]),
            new(202, "Картинг «Вираж у рощи»", "Дневные заезды для начинающих и небольших групп.",
                [new(Activity, ["Картинг"]), new(GroupSize, ["Один человек", "Двое", "3–4 человека"]),
                 new(EntertainmentBudget, ["До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Днём"]), new(District, ["Тракторозаводский"])]),
            new(203, "Бильярдная «Три борта»", "Столы для вечерней игры вдвоём или вчетвером.",
                [new(Activity, ["Бильярд"]), new(GroupSize, ["Двое", "3–4 человека"]),
                 new(EntertainmentBudget, ["До 500 ₽", "До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Вечером"]), new(District, ["Калининский"])]),
            new(204, "Кинотеатр «Лунный кадр»", "Утренние и дневные сеансы для одного зрителя или компании.",
                [new(Activity, ["Кино"]), new(GroupSize, ["Один человек", "Двое", "3–4 человека", "5 и больше"]),
                 new(EntertainmentBudget, ["До 500 ₽", "До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Утром", "Днём"]), new(District, ["Курчатовский"])]),
            new(205, "Квест «Часовой ключ»", "Командная игра с загадками на дневных и вечерних сеансах.",
                [new(Activity, ["Квест"]), new(GroupSize, ["3–4 человека", "5 и больше"]),
                 new(EntertainmentBudget, ["До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Днём", "Вечером"]), new(District, ["Советский"])]),
            new(206, "Боулинг «Северная дорожка»", "Дневные игры для двух игроков и небольших компаний.",
                [new(Activity, ["Боулинг"]), new(GroupSize, ["Двое", "3–4 человека"]),
                 new(EntertainmentBudget, ["До 500 ₽", "До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Днём"]), new(District, ["Металлургический"])]),
            new(207, "Кинозал «Зимний экран»", "Небольшой зал для вечерних показов.",
                [new(Activity, ["Кино"]), new(GroupSize, ["Один человек", "Двое", "3–4 человека"]),
                 new(EntertainmentBudget, ["До 1 000 ₽", "До 1 500 ₽", "До 2 500 ₽"]),
                 new(Time, ["Вечером"]), new(District, ["Ленинский"])])
        ]),
        new("walk", [WalkPlace, WalkFormat, WalkDuration, District, Company],
        [
            new(301, "Сквер «Рябиновая аллея»", "Короткий прогулочный круг со скамейками и тенистыми дорожками.",
                [new(WalkPlace, ["Парк или сквер"]), new(WalkFormat, ["Спокойная прогулка"]),
                 new(WalkDuration, ["До часа", "1–2 часа"]), new(District, ["Центральный"]),
                 new(Company, ["Один или одна", "Вдвоём", "С семьёй"])]),
            new(302, "Набережная «Тихая пристань»", "Маршрут вдоль воды с отдельным участком для велосипедов.",
                [new(WalkPlace, ["Набережная"]), new(WalkFormat, ["Спокойная прогулка", "Активная (велосипед, ролики)"]),
                 new(WalkDuration, ["1–2 часа", "Полдня"]), new(District, ["Калининский"]),
                 new(Company, ["Вдвоём", "С друзьями", "С семьёй"])]),
            new(303, "Маршрут «Старинный квартал»", "Пешеходный маршрут по центральным улицам с историческими стендами.",
                [new(WalkPlace, ["Центр города"]), new(WalkFormat, ["Познавательная", "Спокойная прогулка"]),
                 new(WalkDuration, ["До часа", "1–2 часа"]), new(District, ["Советский"]),
                 new(Company, ["Вдвоём", "С друзьями"])]),
            new(304, "Лесопарк «Лисья тропа»", "Длинные велосипедные дорожки в лесопарке в черте города.",
                [new(WalkPlace, ["Парк или сквер"]), new(WalkFormat, ["Активная (велосипед, ролики)"]),
                 new(WalkDuration, ["Полдня", "Целый день"]), new(District, ["Курчатовский"]),
                 new(Company, ["С друзьями", "С семьёй"])]),
            new(305, "Сквер «Ветер с пруда»", "Небольшой сквер для неспешной прогулки вокруг пруда.",
                [new(WalkPlace, ["Парк или сквер"]), new(WalkFormat, ["Спокойная прогулка"]),
                 new(WalkDuration, ["До часа"]), new(District, ["Ленинский"]),
                 new(Company, ["Один или одна", "Вдвоём"])]),
            new(306, "Парк «Сосновый угол»", "Широкие аллеи для прогулок, велосипедов и семейного отдыха.",
                [new(WalkPlace, ["Парк или сквер"]),
                 new(WalkFormat, ["Спокойная прогулка", "Активная (велосипед, ролики)"]),
                 new(WalkDuration, ["1–2 часа", "Полдня"]), new(District, ["Металлургический"]),
                 new(Company, ["Один или одна", "Вдвоём", "С друзьями", "С семьёй"])]),
            new(307, "Набережная «Дальний берег»", "Прогулочный маршрут с настилами и стендами о местной природе.",
                [new(WalkPlace, ["Набережная"]), new(WalkFormat, ["Познавательная", "Активная (велосипед, ролики)"]),
                 new(WalkDuration, ["1–2 часа"]), new(District, ["Тракторозаводский"]),
                 new(Company, ["Один или одна", "С друзьями"])])
        ])
    ];

    internal sealed record CategorySample(string Slug, QuestionSample[] Questions, PlaceSample[] Places);
    internal sealed record QuestionSample(string Label, string Prompt, string[] Options, string? NeutralOption = null);
    internal sealed record PlaceSample(int Number, string Name, string Description, AnswerGroup[] Matches);
    internal sealed record AnswerGroup(QuestionSample Question, string[] Options);
}
