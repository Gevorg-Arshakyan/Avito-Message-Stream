export class AuthFailedError extends Error {
  constructor(message = "Avito authorization failed") {
    super(message);
    this.name = "AuthFailedError";
  }
}

export class BrowserCrashedError extends Error {
  constructor(message = "Puppeteer browser crashed") {
    super(message);
    this.name = "BrowserCrashedError";
  }
}

export class TunnelDownError extends Error {
  constructor(message = "Cloudflared tunnel appears disconnected") {
    super(message);
    this.name = "TunnelDownError";
  }
}
