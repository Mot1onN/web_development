import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { seedResults } from "./seed-results.mjs";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../../../", import.meta.url));
const project = join("src", "FunFinder.Web");

export default async function startApp() {
    const temporaryDirectory = await mkdtemp(join(await realpath(tmpdir()), "funfinder-e2e-"));
    const databasePath = join(temporaryDirectory, "funfinder.db");
    const env = {
        ...process.env,
        ASPNETCORE_ENVIRONMENT: "Development",
        DOTNET_ENVIRONMENT: "Development",
        ConnectionStrings__FunFinder: 'Data Source="' + databasePath.replaceAll('"', '""') + '"',
        Logging__LogLevel__Microsoft: "Warning",
        "Logging__LogLevel__Microsoft.Hosting.Lifetime": "Information",
    };
    const commandOptions = {
        cwd: root,
        env,
        timeout: 120_000,
        maxBuffer: 1024 * 1024,
        windowsHide: true,
    };
    let app;

    async function cleanUp() {
        if (app?.pid && app.exitCode === null && app.signalCode === null) {
            const exited = once(app, "exit");
            app.kill();
            await exited;
        }
        await rm(temporaryDirectory, { recursive: true, force: true, maxRetries: 3 });
    }

    try {
        await run("dotnet", ["tool", "restore"], commandOptions);
        await run("dotnet", ["build", "FunFinder.slnx", "--configuration", "Release"], commandOptions);
        await run("dotnet", [
            "ef", "database", "update", "--project", project, "--configuration", "Release", "--no-build",
        ], commandOptions);
        seedResults(databasePath);

        app = spawn("dotnet", [
            join("bin", "Release", "net10.0", "FunFinder.Web.dll"), "--urls", "http://127.0.0.1:0",
        ], {
            cwd: join(root, project),
            env,
            stdio: ["ignore", "pipe", "pipe"],
            windowsHide: true,
        });

        process.env.FUNFINDER_E2E_URL = await waitForAddress(app);
        const response = await fetch(process.env.FUNFINDER_E2E_URL, { signal: AbortSignal.timeout(10_000) });
        if (!response.ok) {
            throw new Error(`FunFinder responded with HTTP ${response.status} during startup.`);
        }
        await response.body?.cancel();
        return cleanUp;
    } catch (error) {
        await cleanUp();
        throw error;
    }
}

function waitForAddress(app) {
    return new Promise((resolve, reject) => {
        let output = "";
        const timeout = setTimeout(() => {
            reject(new Error("FunFinder did not start.\n" + output));
        }, 20_000);

        function collect(chunk) {
            output = (output + chunk.toString()).slice(-4096);
            const address = output.match(/Now listening on:\s+(http:\/\/127\.0\.0\.1:\d+)\r?\n/)?.[1];
            if (address) {
                clearTimeout(timeout);
                resolve(address);
            }
        }

        app.stdout.on("data", collect);
        app.stderr.on("data", collect);
        app.once("error", error => {
            clearTimeout(timeout);
            reject(error);
        });
        app.once("exit", code => {
            clearTimeout(timeout);
            reject(new Error(`FunFinder exited with code ${code}.\n${output}`));
        });
    });
}
