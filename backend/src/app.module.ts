import { Module } from "@nestjs/common";
import { ThrottlerModule } from "@nestjs/throttler";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "@/src/app.controller";
import { env } from "@/config/app.config";
import { dataSourceOptions } from "@/config/database.config";
import { MailModule } from "@/mails/mail.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { CatalogModule } from "@/modules/catalog/catalog.module";
import { ChatModule } from "@/modules/chat/chat.module";
import { PostsModule } from "@/modules/post/posts.module";
import { RentModule } from "@/modules/rent/rent.module";
import { ReviewModule } from "@/modules/review/review.module";
import { UsersModule } from "@/modules/users/users.module";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...dataSourceOptions,
      // After "git pull" the new tables are made at the next start. Production uses pnpm migration:run.
      migrationsRun: env.NODE_ENV === "development",
    }),
    // Works only where ThrottlerGuard is used: the auth routes.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }],
      errorMessage: "Too many requests. Please wait a minute and try again.",
    }),
    MailModule,
    UsersModule,
    AuthModule,
    CatalogModule,
    PostsModule,
    RentModule,
    ReviewModule,
    ChatModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
