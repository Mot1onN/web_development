import { expect, test } from "../support/fixtures.mjs";
import { places } from "../support/seed-results.mjs";

test("Карточка открывает поиск адреса на карте в новой вкладке", async ({ context, page, isMobile }) => {
    const mapOrigin = "https://yandex.ru";
    await context.route(url => url.origin === mapOrigin && url.pathname === "/maps/", route =>
        route.fulfill({ contentType: "text/html; charset=utf-8", body: "<h1>Проверка перехода на карту</h1>" }));

    await page.goto("/podbor/fun/results");
    const cards = page.getByRole("list", { name: "Все места", exact: true }).getByRole("article");
    await expect(cards.getByRole("heading")).toHaveText([places.bowling.name, places.karting.name]);
    for (const card of await cards.all()) {
        const address = await card.locator("dd").innerText();
        const link = card.getByRole("link", { name: /^Открыть на карте/ });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
        await expect(link).toHaveAttribute("rel", /\bnoreferrer\b/);
        const url = new URL(await link.getAttribute("href"));
        expect(url.origin).toBe(mapOrigin);
        expect(url.pathname).toBe("/maps/");
        expect(url.searchParams.get("text")).toBe(address);
    }

    const bowlingCard = cards.filter({
        has: page.getByRole("heading", { name: places.bowling.name, exact: true }),
    });
    const link = bowlingCard.getByRole("link", { name: /^Открыть на карте/ });
    const [mapTab] = await Promise.all([
        context.waitForEvent("page"),
        isMobile ? link.tap() : link.click(),
    ]);
    await expect(mapTab.getByRole("heading", { name: "Проверка перехода на карту" })).toBeVisible();
    expect(new URL(mapTab.url()).searchParams.get("text")).toBe(places.bowling.address);
    await expect(page).toHaveURL(/\/podbor\/fun\/results$/);
    await mapTab.close();
});
