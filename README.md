# Avito Message Stream (Nest.js + Puppeteer + WebSocket)

This service starts Puppeteer, opens the Avito profile, listens for new messages from a selected contact, and streams them to the frontend via WebSocket.

## 1. Requirements

- Node.js 20+
- npm 10+
- Chrome/Chromium installed (or built-in Puppeteer browser)
- Cloudflared (for external access)

## 2. Installation

```bash
npm install
```

Copy `.env.example` to `.env` and change the values if necessary.

## 3. Run

```bash
npm run start:dev
```

The frontend will be available at `http://localhost:3000`.

## 4. First Avito Login (Manual)

1. On the first start, the service will open the Avito messages page.
2. Log in manually (including 2FA/QR if required).
3. After a successful login, the session will be saved in `storage/avito-session.json`.
4. On subsequent starts, the service will try to restore the session automatically.

## 5. Tracked User Setup

Set in `.env`:

```env
TARGET_CHAT_NAME=Rushan
```

The service searches for a dialog by name match (e.g., `Rushan` or `Rushan Natfullin`).

## 6. WebSocket Events

- `new_message` — new message:
  - `chatId`
  - `senderName`
  - `text`
  - `timestamp`
  - `fingerprint`
- `status` — worker state:
  - `ok`
  - `auth_required`
  - `browser_restarting`
  - `browser_down`

## 7. Cloudflared Tunnel

### Quick tunnel

```bash
cloudflared tunnel --url http://localhost:3000
```

Cloudflared will provide a public URL like `https://<random>.trycloudflare.com`.

### Named tunnel (recommended for a stable domain)

```bash
cloudflared tunnel login
cloudflared tunnel create avito-stream
cloudflared tunnel route dns avito-stream avito-stream.your-domain.com
```

Create `config.yml`:

```yaml
tunnel: avito-stream
credentials-file: /path/to/credentials.json
ingress:
  - hostname: avito-stream.your-domain.com
    service: http://localhost:3000
  - service: http_status:404
```

Run:

```bash
cloudflared tunnel run avito-stream
```

## 8. Graceful Shutdown and Resilience

- When the Nest application stops, the watcher stops, and Puppeteer closes correctly.
- In case of browser failures, automatic restart is enabled with a limit on attempts (`BROWSER_MAX_RESTARTS`).

## 9. Docker (Optional)

```bash
docker compose up --build
```

The Avito session is stored in the `./storage` volume.

## 10. Typical Problems

- `auth_required`: session is outdated, delete `storage/avito-session.json` and log in again.
- No messages on the front: check the name in `TARGET_CHAT_NAME` and the opening of the correct dialog.
- No external access: check that the Cloudflared process is active and port `3000` is available locally.
