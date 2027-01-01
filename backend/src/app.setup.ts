import { INestApplication, ValidationPipe } from "@nestjs/common";
import { AllExceptionsFilter } from "@/common/filters/all-exceptions.filter";
import { requestLogger } from "@/common/middlewares/request-logger.middleware";

/** Used by the real app and by the tests, so both behave the same. */
export function setupApp(app: INestApplication) {
  app.use(requestLogger);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true, // an unknown field is an error
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}
