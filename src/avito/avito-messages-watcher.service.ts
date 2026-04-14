import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash } from "node:crypto";
import type { AppConfig } from "../config/configuration";
import { MessagesStreamService } from "../messages/messages-stream.service";
import { AvitoBrowserService } from "./avito-browser.service";
import { IncomingMessageDto } from "../messages/dto/incoming-message.dto";

interface RawMessage {
  chatId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

@Injectable()
export class AvitoMessagesWatcherService {
  private readonly logger = new Logger(AvitoMessagesWatcherService.name);
  private timer: NodeJS.Timeout | null = null;
  private readonly emitted = new Set<string>();

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly browser: AvitoBrowserService,
    private readonly stream: MessagesStreamService
  ) {}

  start(): void {
    if (this.timer) return;
    const intervalMs = this.config.get("pollIntervalMs", { infer: true });
    this.timer = setInterval(() => {
      void this.scan().catch((error: unknown) => {
        this.logger.error("Message polling failed", error instanceof Error ? error.stack : "");
      });
    }, intervalMs);
    void this.scan();
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async scan(): Promise<void> {
    const page = this.browser.getPage();
    const target = this.config.get("targetChatName", { infer: true }).toLowerCase();

    const messages = await page.evaluate((targetName: string) => {
      const chatRows = Array.from(document.querySelectorAll('[data-marker="messenger-item/root"]'));
      const targetChat = chatRows.find((node) =>
        (node.textContent ?? "").toLowerCase().includes(targetName)
      ) as HTMLElement | undefined;

      if (targetChat) {
        const isSelected = targetChat.getAttribute('data-is-selected') === 'true' || 
                           targetChat.className.includes('selected');
        if (!isSelected) {
          targetChat.click();
        }
      }

      const messageNodes = Array.from(document.querySelectorAll('[data-marker="message"]'));
      
      return messageNodes
        .map((node) => {
          const textNode = node.querySelector('[data-marker="message-text"]');
          const text = (textNode?.textContent ?? "").trim();
          if (!text) return null;

          const isIncoming = node.getAttribute('data-is-mine') === 'false';
          if (!isIncoming) return null;

          return {
            chatId: targetName,
            senderName: targetName,
            text,
            timestamp: new Date().toISOString()
          };
        })
        .filter(Boolean) as Array<{
        chatId: string;
        senderName: string;
        text: string;
        timestamp: string;
      }>;
    }, target);

    messages.forEach((raw) => this.emitIfNew(raw));
  }

  private async emitIfNew(raw: RawMessage): Promise<void> {
    const fingerprint = createHash("sha256")
      .update(`${raw.chatId}|${raw.senderName}|${raw.text}`)
      .digest("hex");

    if (this.emitted.has(fingerprint)) {
      return;
    }

    this.emitted.add(fingerprint);
    if (this.emitted.size > 10000) {
      const first = this.emitted.values().next().value;
      if (first) this.emitted.delete(first);
    }

    const dto: IncomingMessageDto = {
      ...raw,
      source: "avito",
      fingerprint
    };
    this.stream.publish(dto);
  }
}
