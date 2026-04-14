import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import configuration from "./config/configuration";
import { AvitoModule } from "./avito/avito.module";
import { MessagesModule } from "./messages/messages.module";
import { WsModule } from "./ws/ws.module";
import { FrontendModule } from "./frontend/frontend.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    MessagesModule,
    AvitoModule,
    WsModule,
    FrontendModule
  ]
})
export class AppModule {}
