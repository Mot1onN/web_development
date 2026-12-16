import { expect, test } from "../support/fixtures.mjs";

const food = { slug: "food", title: "Покушать" };
const fun = { slug: "fun", title: "Поразвлечься" };
const walk = { slug: "walk", title: "Погулять" };
const bowlingAnswers = ["Боулинг", "Двое", "Без ограничений", "Вечером", "Любой район"];

function radio(page, name) {
    return page.getByRole("radio", { name, exact: true });
}

function button(page, name) {
    return page.getByRole("button", { name, exact: true });
}

async function openQuestionnaire(page, direction) {
    await page.goto("/");
    await page.getByRole("link", { name: "Начать подбор" }).click();
    await page.getByRole("link", { name: direction.title, exact: true }).click();
    await expect(page.getByRole("heading", { name: direction.title, level: 1, exact: true })).toBeVisible();
    await expect(page.getByText("Вопрос 1 из 5", { exact: true })).toBeVisible();
}

async function finishQuestions(page, answers) {
    for (const [index, answer] of answers.entries()) {
        await expect(page.getByText(`Вопрос ${index + 1} из ${answers.length}`, { exact: true })).toBeVisible();
        await radio(page, answer).check();
        await button(page, index === answers.length - 1 ? "Проверить ответы" : "Далее").click();
    }

    await expect(page.getByRole("heading", { name: "Ваши ответы", exact: true })).toBeVisible();
    await expect(page.locator(".answers dd")).toHaveText(answers);
}

async function showResults(page, direction, heading = "Подходящие места") {
    await page.getByRole("link", { name: "Подобрать места", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/podbor/${direction.slug}/results\\?answerId=`));
    await expect(page.getByRole("heading", { name: heading, level: 1, exact: true })).toBeVisible();
}

async function expectFreshQuestionnaire(page, direction, firstOption) {
    await expect(page).toHaveURL(new RegExp(`/podbor/${direction.slug}$`));
    await expect(page.getByText("Вопрос 1 из 5", { exact: true })).toBeVisible();
    await expect(radio(page, firstOption)).toBeEnabled();
    await expect(page.locator("input:checked")).toHaveCount(0);
    await expect(button(page, "Далее")).toBeDisabled();
}

test("Из главной можно открыть направление и его каталог", async ({ page }, testInfo) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Куда пойти в Челябинске?");
    const directions = page.getByRole("link", { name: "Направления", exact: true });
    if (testInfo.project.use.hasTouch) {
        await directions.tap();
    } else {
        await directions.click();
    }
    await expect(page).toHaveURL(/\/podbor$/);
    for (const direction of [food, fun, walk]) {
        await expect(page.getByRole("link", { name: direction.title, exact: true })).toBeVisible();
    }
    await page.getByRole("link", { name: walk.title, exact: true }).click();
    await page.getByRole("link", { name: "Все места направления", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/walk\/results$/);
    await expect(page.getByRole("heading", { name: "Все места", level: 1, exact: true })).toBeVisible();
    const cards = page.getByRole("list", { name: "Все места", exact: true }).getByRole("article");
    await expect(cards).toHaveCount(7);
    await expect(cards.getByText(walk.title, { exact: true })).toHaveCount(7);
    await expect(page.getByRole("link", { name: "Начать заново", exact: true })).toHaveCount(0);
});

test("История браузера восстанавливает выбранное направление", async ({ page }) => {
    await page.goto("/podbor");
    await page.getByRole("link", { name: food.title, exact: true }).click();
    await expect(page.getByRole("heading", { name: food.title, level: 1, exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Все места направления", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/food\/results$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/podbor\/food$/);
    await expect(radio(page, "Кафе")).toBeEnabled();
    await page.goBack();
    await expect(page).toHaveURL(/\/podbor$/);
    await page.goForward();
    await expect(page.getByRole("heading", { name: food.title, level: 1, exact: true })).toBeVisible();
    await page.getByRole("link", { name: "К выбору направления", exact: true }).click();
    await page.getByRole("link", { name: walk.title, exact: true }).click();
    await expect(radio(page, "Набережная")).toBeEnabled();
});

for (const { direction, answers, name, address } of [
    { direction: food, answers: ["Кафе", "Русская", "До 1 000 ₽", "Центральный", "С семьёй"],
      name: "Кафе «Медовый двор»", address: "Челябинск, тестовый адрес 101" },
    { direction: fun, answers: bowlingAnswers, name: "Боулинг «Кегли у маяка»", address: "Челябинск, тестовый адрес 201" },
    { direction: walk, answers: ["Парк или сквер", "Спокойная прогулка", "До часа", "Центральный", "С семьёй"],
      name: "Сквер «Рябиновая аллея»", address: "Челябинск, тестовый адрес 301" },
]) {
    test(`${direction.title} — анкета открывает точное совпадение`, async ({ page, context, request }) => {
        await openQuestionnaire(page, direction);
        await finishQuestions(page, answers);
        await showResults(page, direction);

        const cards = page.getByRole("list", { name: "Подходящие места", exact: true }).getByRole("article");
        await expect(cards).toHaveCount(1);
        const card = cards.filter({ has: page.getByRole("heading", { name, exact: true }) });
        await expect(card).toBeVisible();
        await expect(card.getByText(direction.title, { exact: true })).toBeVisible();
        await expect(card.getByText(address, { exact: true })).toBeVisible();
        await expect(card.locator(".description")).not.toBeEmpty();

        const resultsUrl = new URL(page.url());
        const answerIds = resultsUrl.searchParams.getAll("answerId").map(Number);
        expect(answerIds).toHaveLength(5);
        const response = await request.post("/api/recommendations", { data: { categorySlug: direction.slug, answerIds } });
        expect(response.status()).toBe(200);
        const places = await response.json();
        expect(places).toMatchObject([{ name, address, category: direction.title }]);
        expect(places[0]).not.toHaveProperty("unmatchedAnswers");

        const newTab = await context.newPage();
        await newTab.goto(resultsUrl.href);
        await expect(newTab.getByRole("article", { name, exact: true })).toBeVisible();
        await newTab.close();
    });
}

test("Нельзя пропустить вопрос, а «Назад» сохраняет ответы", async ({ page }) => {
    await openQuestionnaire(page, fun);
    await expect(button(page, "Далее")).toBeDisabled();
    await radio(page, "Боулинг").check();
    await button(page, "Далее").click();
    await radio(page, "Двое").check();
    await button(page, "Назад").click();
    await expect(radio(page, "Боулинг")).toBeChecked();
    await button(page, "Далее").click();
    await expect(radio(page, "Двое")).toBeChecked();
});

test("Исправление ответа перед подбором меняет карточки", async ({ page }) => {
    await openQuestionnaire(page, fun);
    await finishQuestions(page, bowlingAnswers);
    await button(page, "Изменить ответы").click();
    await expect(radio(page, "Боулинг")).toBeChecked();
    const edited = ["Боулинг", "Двое", "Без ограничений", "Днём", "Любой район"];
    await finishQuestions(page, edited);
    await showResults(page, fun);
    await expect(page.locator(".place-card h2")).toHaveText([
        "Боулинг «Кегли у маяка»", "Боулинг «Северная дорожка»",
    ]);
});

test("Сброс на экране проверки очищает предыдущие ответы", async ({ page }) => {
    await openQuestionnaire(page, fun);
    await finishQuestions(page, bowlingAnswers);
    await button(page, "Начать заново").click();
    await expect(page.locator("input:checked")).toHaveCount(0);
    await expect(button(page, "Далее")).toBeDisabled();
    await radio(page, "Кино").check();
    await button(page, "Далее").click();
    await expect(page.locator("input:checked")).toHaveCount(0);
    await expect(button(page, "Далее")).toBeDisabled();
});

test("После успешного подбора можно сбросить анкету и получить новую выдачу", async ({ page }) => {
    await openQuestionnaire(page, fun);
    await finishQuestions(page, bowlingAnswers);
    await showResults(page, fun);
    await expect(page.getByRole("article", { name: "Боулинг «Кегли у маяка»", exact: true })).toBeVisible();
    const previousIds = new Set(new URL(page.url()).searchParams.getAll("answerId"));
    await expect.poll(() => page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    await page.getByRole("link", { name: "Начать заново", exact: true }).click();
    await expectFreshQuestionnaire(page, fun, "Боулинг");
    const newAnswers = ["Кино", "Один человек", "До 500 ₽", "Утром", "Курчатовский"];
    await finishQuestions(page, newAnswers);
    await showResults(page, fun);
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("article", { name: "Кинотеатр «Лунный кадр»", exact: true })).toBeVisible();
    const newIds = new URL(page.url()).searchParams.getAll("answerId");
    expect(newIds).toHaveLength(5);
    expect(newIds.some(id => previousIds.has(id))).toBe(false);
});

test("Ближайшие варианты показывают отличия и позволяют начать подбор заново", async ({ page, request }) => {
    await openQuestionnaire(page, fun);
    await finishQuestions(page, ["Картинг", "Один человек", "Без ограничений", "Утром", "Любой район"]);
    await showResults(page, fun, "Ближайшие варианты");
    const cards = page.getByRole("list", { name: "Ближайшие варианты", exact: true }).getByRole("article");
    await expect(cards.locator("h2")).toHaveText(["Картинг «Вираж у рощи»", "Кинотеатр «Лунный кадр»"]);
    await expect(cards.nth(0).locator(".differences li")).toHaveText(["Время — Утром"]);
    await expect(cards.nth(1).locator(".differences li")).toHaveText(["Тип развлечения — Картинг"]);
    await expect.poll(() => page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    const answerIds = new URL(page.url()).searchParams.getAll("answerId").map(Number);
    const response = await request.post("/api/recommendations", { data: { categorySlug: fun.slug, answerIds } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject([
        { name: "Картинг «Вираж у рощи»", unmatchedAnswers: [{ question: "Время", answer: "Утром" }] },
        { name: "Кинотеатр «Лунный кадр»", unmatchedAnswers: [{ question: "Тип развлечения", answer: "Картинг" }] },
    ]);

    await expect(page.getByRole("link", { name: "Изменить ответы", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "К выбору направления", exact: true })).toHaveAttribute("href", "podbor");
    await page.getByRole("link", { name: "Начать заново", exact: true }).click();
    await expectFreshQuestionnaire(page, fun, "Картинг");
});

test("При нуле совпавших ответов каталог направления всё равно доступен", async ({ page }) => {
    await page.goto("/podbor/walk");
    const option = radio(page, "Природа за городом");
    await expect(option).toBeEnabled();
    const answerId = await option.getAttribute("value");
    await page.goto(`/podbor/walk/results?answerId=${answerId}`);
    const cards = page.getByRole("list", { name: "Ближайшие варианты", exact: true }).getByRole("article");
    await expect(cards).toHaveCount(7);
    await expect(cards.getByText(walk.title, { exact: true })).toHaveCount(7);
    await expect(cards.locator(".differences li")).toHaveText(Array(7).fill("Тип места — Природа за городом"));
});

test("Сброс восстановленной анкеты убирает ответы из ссылки даже после перезагрузки", async ({ page }) => {
    const answers = ["Картинг", "Один человек", "Без ограничений", "Утром", "Любой район"];
    await openQuestionnaire(page, fun);
    await finishQuestions(page, answers);
    await showResults(page, fun, "Ближайшие варианты");
    await page.getByRole("link", { name: "Изменить ответы", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/fun\?answerId=/);
    await expect(page.locator(".answers .answer-text")).toHaveText(answers);

    await button(page, "Начать заново").click();
    await expectFreshQuestionnaire(page, fun, "Картинг");
    await page.reload();
    await expectFreshQuestionnaire(page, fun, "Картинг");
    await radio(page, "Кино").check();
    await button(page, "Далее").click();
    await expect(radio(page, "Один человек")).not.toBeChecked();
    await expect(button(page, "Далее")).toBeDisabled();
});

test("Из ближайших вариантов можно изменить один ответ и получить точное совпадение", async ({ page }) => {
    const originalAnswers = ["Картинг", "Один человек", "Без ограничений", "Утром", "Любой район"];
    await openQuestionnaire(page, fun);
    await finishQuestions(page, originalAnswers);
    await showResults(page, fun, "Ближайшие варианты");
    const originalIds = new URL(page.url()).searchParams.getAll("answerId");
    await page.getByRole("link", { name: "Изменить ответы", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/fun\?answerId=/);
    expect(new URL(page.url()).searchParams.getAll("answerId")).toEqual(originalIds);

    await page.reload();
    await expect(page.getByRole("heading", { name: "Ваши ответы", exact: true })).toBeVisible();
    await expect(page.locator(".answers .answer-text")).toHaveText(originalAnswers);
    await expect.poll(() => page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    await button(page, "Изменить ответ «Время»").click();
    await expect(page.getByRole("heading", { name: "В какое время дня вам удобно?", exact: true })).toBeFocused();
    await expect(radio(page, "Утром")).toBeChecked();
    await radio(page, "Вечером").check();
    await button(page, "Отмена").click();
    await expect(page.getByRole("heading", { name: "Ваши ответы", exact: true })).toBeFocused();
    await expect(page.locator(".answers .answer-text")).toHaveText(originalAnswers);

    await button(page, "Изменить ответ «Время»").click();
    await expect(radio(page, "Утром")).toBeChecked();
    await radio(page, "Днём").check();
    await button(page, "Сохранить ответ").click();
    await expect(page.locator(".answers .answer-text")).toHaveText([
        "Картинг", "Один человек", "Без ограничений", "Днём", "Любой район",
    ]);

    await showResults(page, fun);
    await expect(page.getByRole("article", { name: "Картинг «Вираж у рощи»", exact: true })).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(1);
    const updatedIds = new URL(page.url()).searchParams.getAll("answerId");
    expect(updatedIds).toHaveLength(5);
    expect(updatedIds.slice(0, 3)).toEqual(originalIds.slice(0, 3));
    expect(updatedIds[3]).not.toBe(originalIds[3]);
    expect(updatedIds[4]).toBe(originalIds[4]);
});

test("Неполная ссылка заполняет известные ответы и открывает первый пропущенный вопрос", async ({ page }) => {
    await openQuestionnaire(page, food);
    await finishQuestions(page, ["Фастфуд", "Грузинская", "Без ограничений", "Любой район", "С друзьями"]);
    await showResults(page, food, "Ближайшие варианты");
    const partialUrl = new URL(page.url());
    const previousIds = partialUrl.searchParams.getAll("answerId");
    partialUrl.search = new URLSearchParams(previousIds.slice(0, 2).map(id => ["answerId", id])).toString();
    await page.goto(partialUrl.href);
    await expect(page.getByRole("heading", { name: "Ближайшие варианты", level: 1, exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Изменить ответы", exact: true }).click();
    await expect(page.getByText("Вопрос 3 из 5", { exact: true })).toBeVisible();
    await expect(button(page, "Далее")).toBeDisabled();

    await button(page, "Назад").click();
    await expect(radio(page, "Грузинская")).toBeChecked();
    await radio(page, "Азиатская").check();
    await button(page, "Далее").click();
    await radio(page, "Без ограничений").check();
    await button(page, "Далее").click();
    await radio(page, "Любой район").check();
    await button(page, "Далее").click();
    await radio(page, "С друзьями").check();
    await button(page, "Проверить ответы").click();
    await expect(page.locator(".answers .answer-text")).toHaveText([
        "Фастфуд", "Азиатская", "Без ограничений", "Любой район", "С друзьями",
    ]);
    await showResults(page, food);
    await expect(page.getByRole("article", { name: "Бистро «Рис и огонь»", exact: true })).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(1);
});

test("Ответы без ограничений оставляют все места направления", async ({ page }) => {
    await openQuestionnaire(page, food);
    await finishQuestions(page, ["Неважно", "Неважно", "Без ограничений", "Любой район", "Неважно"]);
    await showResults(page, food);
    await expect(page.getByRole("article")).toHaveCount(7);
});

test("Неверный фильтр и неизвестное направление показывают понятные страницы", async ({ page }) => {
    await page.goto("/podbor/fun/results?answerId=abc");
    await expect(page.getByRole("heading", { name: "Не удалось выполнить подбор", exact: true })).toBeVisible();
    await expect(page.getByText("В ссылке указан неверный идентификатор ответа.", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Изменить ответы", exact: true })).toHaveCount(0);
    const response = await page.goto("/podbor/unknown");
    expect(response.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Страница не найдена", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "На главную", exact: true }).click();
    await expect(page.getByRole("link", { name: "Начать подбор" })).toBeVisible();
});

test("API отклоняет несовместимые ответы и принимает нейтральный вариант", async ({ page, request }) => {
    await page.goto("/podbor/fun");
    await expect(radio(page, "Боулинг")).toBeEnabled();
    const bowling = Number(await radio(page, "Боулинг").getAttribute("value"));
    const anyActivity = Number(await radio(page, "Любой вариант").getAttribute("value"));
    await page.goto("/podbor/food");
    await expect(radio(page, "Кафе")).toBeEnabled();
    const cafe = Number(await radio(page, "Кафе").getAttribute("value"));
    expect(bowling).toBeGreaterThan(0);
    expect(anyActivity).toBeGreaterThan(0);
    expect(cafe).toBeGreaterThan(0);

    for (const [ids, message] of [
        [[bowling, anyActivity], /один ответ на каждый вопрос/],
        [[bowling, cafe], /отсутствуют в выбранной категории/],
    ]) {
        const response = await request.post("/api/recommendations", { data: { categorySlug: "fun", answerIds: ids } });
        expect(response.status()).toBe(400);
        expect((await response.json()).errors.answerIds[0]).toMatch(message);
    }
    const neutral = await request.post("/api/recommendations", {
        data: { categorySlug: "fun", answerIds: [anyActivity] },
    });
    expect(neutral.status()).toBe(200);
    expect(await neutral.json()).toHaveLength(7);
});
