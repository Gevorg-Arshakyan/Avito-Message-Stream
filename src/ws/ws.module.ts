import { Module } from "@nestjs/common";
import { MessagesModule } from "../messages/messages.module";
import { AvitoModule } from "../avito/avito.module";
import { MessagesGateway } from "./messages.gateway";

@Module({
  imports: [MessagesModule, AvitoModule],
  providers: [MessagesGateway]
})
export class WsModule {}
