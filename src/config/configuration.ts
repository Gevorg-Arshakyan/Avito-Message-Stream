export interface AppConfig {
  port: number;
  wsCorsOrigin: string;
  targetChatName: string;
  avitoMessagesUrl: string;
  avitoSessionFile: string;
  avitoStateFile: string;
  puppeteerHeadless: boolean;
  puppeteerSlowMo: number;
  puppeteerExecutablePath: string;
  pollIntervalMs: number;
  browserRestartDelayMs: number;
  browserMaxRestarts: number;
}

export default (): AppConfig => ({
  port: Number(process.env.PORT ?? 3000),
  wsCorsOrigin: process.env.WS_CORS_ORIGIN ?? "*",
  targetChatName: process.env.TARGET_CHAT_NAME ?? "Рушан",
  avitoMessagesUrl:
    process.env.AVITO_MESSAGES_URL ?? "https://www.avito.ru/profile/messenger",
  avitoSessionFile: process.env.AVITO_SESSION_FILE ?? "storage/avito-session.json",
  avitoStateFile: process.env.AVITO_STATE_FILE ?? "storage/avito-state.json",
  puppeteerHeadless: (process.env.PUPPETEER_HEADLESS ?? "true") === "true",
  puppeteerSlowMo: Number(process.env.PUPPETEER_SLOW_MO ?? 0),
  puppeteerExecutablePath:
    process.env.PUPPETEER_EXECUTABLE_PATH ??
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS ?? 1500),
  browserRestartDelayMs: Number(process.env.BROWSER_RESTART_DELAY_MS ?? 5000),
  browserMaxRestarts: Number(process.env.BROWSER_MAX_RESTARTS ?? 10)
});
