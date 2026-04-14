import { Module } from "@nestjs/common";
import { MessagesStreamService } from "./messages-stream.service";

@Module({
  providers: [MessagesStreamService],
  exports: [MessagesStreamService]
})
export class MessagesModule {}
