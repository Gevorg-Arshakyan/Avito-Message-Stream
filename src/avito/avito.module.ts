import { Module } from "@nestjs/common";
import { MessagesModule } from "../messages/messages.module";
import { AvitoBrowserService } from "./avito-browser.service";
import { SessionStoreService } from "./session-store.service";
import { AvitoMessagesWatcherService } from "./avito-messages-watcher.service";
import { AvitoLifecycleService } from "./avito-lifecycle.service";

@Module({
  imports: [MessagesModule],
  providers: [
    SessionStoreService,
    AvitoBrowserService,
    AvitoMessagesWatcherService,
    AvitoLifecycleService
  ],
  exports: [AvitoLifecycleService]
})
export class AvitoModule {}
