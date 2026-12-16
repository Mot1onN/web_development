import { expect, test } from "../support/fixtures.mjs";

test("Управление подбором с клавиатуры или касаниями в мобильном профиле", async ({ page, isMobile }) => {
    await page.goto("/");

    if (isMobile) {
        await page.getByRole("link", { name: "Начать подбор" }).tap();
        await page.getByRole("link", { name: "Поразвлечься", exact: true }).tap();
        const bowling = page.getByRole("radio", { name: "Боулинг", exact: true });
        await expect(bowling).toBeEnabled();
        const option = page.locator("label").filter({ has: bowling });
        expect((await option.boundingBox()).height).toBeGreaterThanOrEqual(44);
        await option.tap();
        await expect(bowling).toBeChecked();
        await page.getByRole("button", { name: "Далее" }).tap();
        await expect(page.getByRole("heading", { name: "Сколько человек пойдёт?", exact: true })).toBeVisible();
        return;
    }

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Перейти к содержимому", exact: true });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
    await expect(page.getByRole("main")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Начать подбор" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Чем хотите заняться?", exact: true })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Покушать", exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Поразвлечься", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    const bowling = page.getByRole("radio", { name: "Боулинг", exact: true });
    await expect(bowling).toBeEnabled();
    await expect(page.getByRole("heading", { name: "Поразвлечься", exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(bowling).toBeFocused();
    await expect(page.locator("label").filter({ has: bowling })).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Space");
    await expect(bowling).toBeChecked();
    const next = page.getByRole("button", { name: "Далее" });
    await expect(next).toBeEnabled();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Сколько человек пойдёт?", exact: true })).toBeFocused();
});

test("Основные экраны помещаются в ширину окна при тексте 200%", async ({ page }) => {
    for (const [url, title] of [
        ["/", "Куда пойти в Челябинске?"],
        ["/podbor", "Чем хотите заняться?"],
        ["/podbor/fun", "Поразвлечься"],
        ["/podbor/fun/results", "Все места"],
    ]) {
        await page.goto(url);
        await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
        if (url === "/podbor/fun") {
            await expect(page.getByRole("radio").first()).toBeEnabled();
        }
        await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, url).toBeLessThanOrEqual(1);
    }
});
