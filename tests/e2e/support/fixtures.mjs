import { expect, test as base } from "@playwright/test";

export const test = base.extend({
    baseURL: async ({}, use) => {
        const url = process.env.FUNFINDER_E2E_URL;
        if (!url) {
            throw new Error("FunFinder test server address is missing.");
        }
        await use(url);
    },
    page: async ({ page }, use) => {
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await use(page);
        expect(errors, "Unexpected browser errors").toEqual([]);
    },
});

export { expect };
