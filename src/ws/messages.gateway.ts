import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ConfigService } from "@nestjs/config";
import { MessagesStreamService } from "../messages/messages-stream.service";
import type { AppConfig } from "../config/configuration";
import { AvitoLifecycleService } from "../avito/avito-lifecycle.service";

@WebSocketGateway({
  cors: { origin: "*" }
})
export class MessagesGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly stream: MessagesStreamService,
    private readonly lifecycle: AvitoLifecycleService
  ) {}

  afterInit(): void {
    this.stream.messages$.subscribe((message) => {
      this.server.emit("new_message", message);
    });

    this.lifecycle.status$.subscribe((payload) => {
      this.server.emit(payload.event, payload);
    });

    const origin = this.config.get("wsCorsOrigin", { infer: true });
    this.server.engine.opts.cors = { origin };
  }

  handleConnection(client: Socket): void {
    client.emit("status", { event: "status", status: "ok" });
  }
}
