import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { ValidationPipe } from "@nestjs/common";
import { join } from "node:path";
import { ConfigService } from "@nestjs/config";
import type { AppConfig } from "./config/configuration";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService<AppConfig, true>);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useStaticAssets(join(process.cwd(), "public"));

  const port = config.get("port", { infer: true });
  await app.listen(port);
  console.log("");
  console.log("================================================================");
  console.log(`[Avito Stream] Application is running on: http://localhost:${port}`);
  console.log(`[Avito Stream] Open Frontend: http://localhost:${port}/index.html`);
  console.log("================================================================");
  console.log("");
}

void bootstrap();
