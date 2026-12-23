import { spawn, type ChildProcess } from "child_process";
import fs from "fs";
import path from "path";
import chromium from "@sparticuz/chromium";
import puppeteer, { type Browser } from "puppeteer";

const PORT = 3099;
const BASE_URL = `http://localhost:${PORT}`;
const CV_URL = `${BASE_URL}/resume`;
const OUTPUT_PATH = path.resolve("public/download/resume.pdf");

const SERVER_STARTUP_TIMEOUT = 30_000;
const POLL_INTERVAL = 500;

async function waitForServer(url: string, timeout: number, server: ChildProcess): Promise<void> {
  // Fail fast if the spawned Next.js server exits before it is ready (e.g. no build, port in use).
  let exited: string | null = null;
  const onExit = (code: number | null, signal: NodeJS.Signals | null) => {
    exited = `Next.js server exited before it was ready (code ${code}, signal ${signal})`;
  };
  server.once("exit", onExit);

  try {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (exited) throw new Error(exited);
      try {
        const res = await fetch(url);
        if (res.ok) return;
      } catch {
        // Server not ready yet
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL));
    }
    if (exited) throw new Error(exited);
    throw new Error(`Server did not start within ${timeout}ms`);
  } finally {
    server.off("exit", onExit);
  }
}

async function main() {
  let server: ChildProcess | null = null;
  let browser: Browser | null = null;

  try {
    console.log(`Starting Next.js server on port ${PORT}...`);

    server = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "start", "--port", String(PORT)],
      {
        env: { ...process.env, PORT: String(PORT), HOSTNAME: "localhost" },
        stdio: "pipe",
      }
    );

    server.stderr?.on("data", (data: Buffer) => {
      const msg = data.toString();
      if (!msg.includes("ExperimentalWarning")) {
        process.stderr.write(msg);
      }
    });

    await waitForServer(BASE_URL, SERVER_STARTUP_TIMEOUT, server);
    console.log("Server is ready.");

    // Resolve Chromium executable
    let executablePath: string | undefined;
    let extraArgs: string[] = [];
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      // Docker: system Chromium set explicitly
      executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    } else if (process.platform === "linux") {
      // Vercel/CI: @sparticuz/chromium bundles its own libs — avoids missing .so errors
      executablePath = await chromium.executablePath();
      extraArgs = chromium.args;
    }
    // else Windows/Mac local: use puppeteer's bundled Chromium (default)

    browser = await puppeteer.launch({
      headless: true,
      executablePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox", ...extraArgs],
    });
    const page = await browser.newPage();

    // Force light mode
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);

    console.log(`Navigating to ${CV_URL}...`);
    const res = await page.goto(CV_URL, { waitUntil: "networkidle0", timeout: 30_000 });
    if (!res?.ok()) {
      throw new Error(`Failed to load ${CV_URL}: HTTP ${res?.status() ?? "no response"}`);
    }

    // Make sure web fonts are loaded before printing
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
    console.log(`Generating PDF at ${OUTPUT_PATH}...`);
    await page.pdf({
      path: OUTPUT_PATH,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    console.log("PDF generated successfully.");
  } finally {
    if (browser) {
      await browser.close().catch((err) => console.error("Failed to close browser:", err));
    }
    if (server && server.exitCode === null && server.signalCode === null) {
      server.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error("Failed to generate resume PDF:", err);
  process.exit(1);
});
