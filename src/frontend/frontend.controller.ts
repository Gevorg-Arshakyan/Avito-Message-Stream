import { Controller, Get, Res } from "@nestjs/common";
import { Response } from "express";
import { join } from "node:path";

@Controller()
export class FrontendController {
  @Get("/")
  root(@Res() res: Response): void {
    res.sendFile(join(process.cwd(), "public", "index.html"));
  }
}
