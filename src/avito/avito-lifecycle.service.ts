import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Subject } from "rxjs";
import type { AppConfig } from "../config/configuration";
import { AvitoBrowserService } from "./avito-browser.service";
import { AvitoMessagesWatcherService } from "./avito-messages-watcher.service";
import { AVITO_STATUS_EVENT, AvitoStatus } from "./avito.constants";

@Injectable()
export class AvitoLifecycleService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(AvitoLifecycleService.name);
  private restartAttempts = 0;
  private readonly statusSubject = new Subject<{ event: string; status: AvitoStatus }>();

  readonly status$ = this.statusSubject.asObservable();

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly browser: AvitoBrowserService,
    private readonly watcher: AvitoMessagesWatcherService
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    void this.start();
  }

  async onModuleDestroy(): Promise<void> {
    this.watcher.stop();
    await this.browser.close();
  }

  async restart(): Promise<void> {
    const maxRestarts = this.config.get("browserMaxRestarts", { infer: true });
    if (this.restartAttempts >= maxRestarts) {
      this.publishStatus("browser_down");
      this.logger.error("Max browser restart attempts reached");
      return;
    }

    this.restartAttempts += 1;
    this.publishStatus("browser_restarting");
    await this.browser.close();
    const delay = this.config.get("browserRestartDelayMs", { infer: true });
    await new Promise((resolve) => setTimeout(resolve, delay));
    await this.start();
  }

  private async start(): Promise<void> {
    try {
      await this.browser.init();
      this.watcher.start();
      this.restartAttempts = 0;
      this.publishStatus("ok");
    } catch (error) {
      this.publishStatus("auth_required");
      this.logger.error(`Lifecycle start failed: ${error instanceof Error ? error.message : String(error)}`, error instanceof Error ? error.stack : "");
      await this.restart();
    }
  }

  private publishStatus(status: AvitoStatus): void {
    this.statusSubject.next({ event: AVITO_STATUS_EVENT, status });
  }
}
