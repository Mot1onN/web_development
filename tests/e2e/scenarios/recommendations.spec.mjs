import { expect, test } from "../support/fixtures.mjs";
import { answers, places } from "../support/seed-results.mjs";

const entertainment = "/podbor/fun/results";

async function submitEntertainmentAnswers(page, activity, time) {
    await page.getByRole("radio", { name: activity, exact: true }).check();
    await page.getByRole("button", { name: "Далее", exact: true }).click();
    await page.getByRole("radio", { name: time, exact: true }).check();
    await page.getByRole("button", { name: "Проверить ответы" }).click();
    await expect(page.getByRole("heading", { name: "Ваши ответы" })).toBeVisible();
    await page.getByRole("link", { name: "Подобрать места" }).click();
}

async function expectFreshEntertainmentQuestionnaire(page) {
    await expect(page).toHaveURL(/\/podbor\/fun$/);
    await expect(page.getByText("Вопрос 1 из 2", { exact: true })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Боулинг", exact: true })).toBeEnabled();
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Далее", exact: true })).toBeDisabled();
}

test("С главной открывается каталог выбранного направления", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Начать подбор" }).click();
    await page.getByRole("link", { name: "Покушать", exact: true }).click();
    await page.getByRole("link", { name: "Все места направления" }).click();
    await expect(page).toHaveURL(/\/podbor\/food\/results$/);
    await expect(page.getByRole("heading", { name: places.food.name })).toBeVisible();
    await expect(page.getByText(places.food.address, { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: places.bowling.name })).toHaveCount(0);

    await page.getByRole("link", { name: "К направлению", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/food$/);
    await expect(page.getByRole("heading", { name: "Покушать", level: 1, exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("heading", { name: places.food.name })).toBeVisible();
});

test("Без фильтров видны все места выбранного направления", async ({ page }) => {
    await page.goto(entertainment);
    const catalog = page.getByRole("list", { name: "Все места" });
    await expect(catalog.getByRole("listitem")).toHaveCount(2);
    await expect(catalog.getByRole("heading")).toHaveText([places.bowling.name, places.karting.name]);
    await expect(page.getByRole("link", { name: "Начать заново", exact: true })).toHaveCount(0);
});

test("Анкета открывает точное совпадение, которое возвращает API", async ({ page, request }) => {
    const answerIds = [answers.bowling, answers.evening];
    const response = await request.post("/api/recommendations", { data: { categorySlug: "fun", answerIds } });
    expect(response.ok()).toBe(true);
    const result = await response.json();
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe(places.bowling.name);

    await page.goto("/podbor/fun");
    await submitEntertainmentAnswers(page, "Боулинг", "Вечером");
    await expect(page).toHaveURL(url =>
        url.pathname === entertainment && url.searchParams.getAll("answerId").join(",") === answerIds.join(","),
    );
    await page.reload();
    const catalog = page.getByRole("list", { name: "Подходящие места" });
    await expect(catalog.getByRole("heading")).toHaveText([result[0].name]);
    await expect(catalog.getByText(result[0].address, { exact: true })).toBeVisible();
});

test("После точного подбора можно сбросить анкету и получить новую выдачу", async ({ page }) => {
    await page.goto("/podbor/fun");
    await submitEntertainmentAnswers(page, "Боулинг", "Вечером");
    const catalog = page.getByRole("list", { name: "Подходящие места" });
    await expect(catalog.getByRole("heading")).toHaveText([places.bowling.name]);

    await page.getByRole("link", { name: "Начать заново", exact: true }).click();
    await expectFreshEntertainmentQuestionnaire(page);
    await submitEntertainmentAnswers(page, "Картинг", "Утром");
    await expect(page).toHaveURL(url =>
        url.pathname === entertainment
        && url.searchParams.getAll("answerId").join(",") === [answers.karting, answers.morning].join(","),
    );
    await expect(catalog.getByRole("heading")).toHaveText([places.karting.name]);
});

test("Ближайшие варианты показывают отличия и позволяют начать подбор заново", async ({ page }) => {
    await page.goto(`${entertainment}?answerId=${answers.bowling}&answerId=${answers.morning}`);
    const catalog = page.getByRole("list", { name: "Ближайшие варианты" });
    const bowling = catalog.getByRole("article", { name: places.bowling.name });
    const karting = catalog.getByRole("article", { name: places.karting.name });
    await expect(bowling.getByText("Ответы без совпадения", { exact: true })).toBeVisible();
    await expect(bowling.getByRole("listitem")).toHaveText("Время — Утром");
    await expect(karting.getByRole("listitem")).toHaveText("Вид развлечения — Боулинг");
    await expect(page.getByRole("link", { name: "Изменить ответы", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "К выбору направления", exact: true })).toHaveAttribute("href", "podbor");
    await page.getByRole("link", { name: "Начать заново", exact: true }).click();
    await expectFreshEntertainmentQuestionnaire(page);
});

test("Сброс восстановленной анкеты удаляет ответы из ссылки даже после перезагрузки", async ({ page }) => {
    await page.goto(`${entertainment}?answerId=${answers.bowling}&answerId=${answers.morning}`);
    await page.getByRole("link", { name: "Изменить ответы", exact: true }).click();
    await expect(page).toHaveURL(/\/podbor\/fun\?answerId=/);
    await expect(page.locator(".answers .answer-text")).toHaveText(["Боулинг", "Утром"]);

    await page.getByRole("button", { name: "Начать заново", exact: true }).click();
    await expectFreshEntertainmentQuestionnaire(page);
    await page.reload();
    await expectFreshEntertainmentQuestionnaire(page);
    await page.getByRole("radio", { name: "Картинг", exact: true }).check();
    await page.getByRole("button", { name: "Далее", exact: true }).click();
    const previousAnswer = page.getByRole("radio", { name: "Утром", exact: true });
    await expect(previousAnswer).toBeVisible();
    await expect(previousAnswer).not.toBeChecked();
    await expect(page.getByRole("button", { name: "Проверить ответы", exact: true })).toBeDisabled();
});

test("Пустой каталог показывает сообщение", async ({ page }) => {
    await page.goto("/podbor/walk/results");
    await expect(page.getByRole("heading", { name: "В этом направлении пока нет мест" })).toBeVisible();
});

test("Нечисловой и неизвестный ответы дают понятные ошибки", async ({ page }) => {
    await page.goto(`${entertainment}?answerId=bad`);
    await expect(page.getByText("В ссылке указан неверный идентификатор ответа.")).toBeVisible();

    await page.goto(`${entertainment}?answerId=999`);
    await expect(page.getByRole("heading", { name: "Не удалось выполнить подбор" })).toBeVisible();
    await expect(page.getByText("Один или несколько ответов отсутствуют в выбранной категории.")).toBeVisible();
});

test("Неизвестное направление возвращает страницу 404", async ({ page }) => {
    const response = await page.goto("/podbor/unknown/results");
    expect(response.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
});

test("Список мест читается при размере текста 200%", async ({ page }) => {
    await page.goto(entertainment);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await expect(page.getByRole("heading", { name: places.bowling.name })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
});
