import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import puppeteer, { Browser, Page } from "puppeteer";
import type { AppConfig } from "../config/configuration";
import { SessionStoreService } from "./session-store.service";
import { AuthFailedError } from "../common/errors/domain-errors";

@Injectable()
export class AvitoBrowserService {
  private readonly logger = new Logger(AvitoBrowserService.name);
  private browser: Browser | null = null;
  private page: Page | null = null;

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly sessionStore: SessionStoreService
  ) {}

  getPage(): Page {
    if (!this.page) {
      throw new Error("Puppeteer page is not initialized");
    }
    return this.page;
  }

  async init(): Promise<void> {
    const headless = this.config.get("puppeteerHeadless", { infer: true });
    const slowMo = this.config.get("puppeteerSlowMo", { infer: true });
    const executablePath = this.config.get("puppeteerExecutablePath", { infer: true });

    this.browser = await puppeteer.launch({
      headless,
      slowMo,
      executablePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });
    this.page = await this.browser.newPage();

    await this.restoreSessionIfExists();
    await this.page.goto(this.config.get("avitoMessagesUrl", { infer: true }), {
      waitUntil: "networkidle2"
    });

    const authorized = await this.isAuthorized();
    if (!authorized) {
      this.logger.warn("Not authorized. Starting manual login flow...");
      await this.handleManualLogin();
    }

    this.logger.log("Avito browser is ready");
  }

  async close(): Promise<void> {
    try {
      await this.page?.close();
      await this.browser?.close();
    } finally {
      this.page = null;
      this.browser = null;
    }
  }

  private async restoreSessionIfExists(): Promise<void> {
    if (!this.page) return;
    const session = await this.sessionStore.load(
      this.config.get("avitoSessionFile", { infer: true })
    );
    if (!session) return;

    if (Array.isArray(session.cookies) && session.cookies.length > 0) {
      await this.page.setCookie(...(session.cookies as Parameters<Page["setCookie"]>));
    }

    await this.page.evaluate((entries: Record<string, string>) => {
      Object.entries(entries).forEach(([key, value]) => localStorage.setItem(key, value));
    }, session.localStorage ?? {});
  }

  private async isAuthorized(): Promise<boolean> {
    if (!this.page) return false;
    try {
      await this.page.waitForSelector("body", { timeout: 60000 });
    } catch (e) {
      this.logger.error("Timed out waiting for 'body' tag to appear on page. Page may be slow or blocked.");
      throw e;
    }
    const url = this.page.url();
    const hasLoginUrl = /login|auth|signin/i.test(url);
    return !hasLoginUrl;
  }

  private async handleManualLogin(): Promise<void> {
    if (!this.page) {
      throw new AuthFailedError();
    }
    this.logger.warn("Session invalid. Manual login required in opened browser.");

    await this.page.bringToFront();
    this.logger.log("Waiting for user to log in... (10m timeout)");
    await this.page.waitForFunction(
      () => !/login|auth|signin/i.test(window.location.href),
      { timeout: 600000 }
    );

    const cookies = await this.page.cookies();
    const localStorageState = await this.page.evaluate(() => {
      const result: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key) result[key] = localStorage.getItem(key) ?? "";
      }
      return result;
    });

    await this.sessionStore.save(this.config.get("avitoSessionFile", { infer: true }), {
      cookies,
      localStorage: localStorageState
    });
  }
}
