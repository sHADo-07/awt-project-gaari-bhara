import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { join } from "path";
import { AppModule } from "@/src/app.module";
import { setupApp } from "@/src/app.setup";
import { env } from "@/config/app.config";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(helmet());
  app.enableCors({
    origin: env.CORS_ORIGINS.split(",").map((origin) => origin.trim()),
  });
  app.useStaticAssets(join(process.cwd(), "uploads"), { prefix: "/uploads/" });
  setupApp(app);

  // The API documentation is for developers, so it is not open in production.
  if (env.NODE_ENV !== "production") {
    const config = new DocumentBuilder()
      .setTitle("Gaari Bhara API")
      .setVersion("1.0")
      .addBearerAuth()
      .build();
    SwaggerModule.setup("api", app, SwaggerModule.createDocument(app, config));
  }

  await app.listen(env.PORT);
}
bootstrap();
