import { Injectable, Logger } from "@nestjs/common";
import { promises as fs } from "node:fs";
import { dirname } from "node:path";

interface StoredSession {
  cookies: unknown[];
  localStorage: Record<string, string>;
}

@Injectable()
export class SessionStoreService {
  private readonly logger = new Logger(SessionStoreService.name);

  async load(sessionFile: string): Promise<StoredSession | null> {
    try {
      const content = await fs.readFile(sessionFile, "utf8");
      return JSON.parse(content) as StoredSession;
    } catch {
      return null;
    }
  }

  async save(sessionFile: string, session: StoredSession): Promise<void> {
    await fs.mkdir(dirname(sessionFile), { recursive: true });
    await fs.writeFile(sessionFile, JSON.stringify(session, null, 2), "utf8");
    this.logger.log(`Session persisted to ${sessionFile}`);
  }
}
