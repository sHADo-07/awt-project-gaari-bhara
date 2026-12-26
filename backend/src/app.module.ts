import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PostgresDatabaseProviderModule } from "@/providers/database/postgres/provider.module";
import { AppController } from "@/src/app.controller";
import { AppService } from "@/src/app.service";
import global_config from "@/config/global_config";
import { BullModule } from "@nestjs/bull";
import { InMemoryCacheModule } from "@/providers/cache/in-memory/in-memory-cache.module";
import { MailModule } from "@/mails/mail.module";
import { UsersModule } from "@/modules/users/users.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { CatalogModule } from "@/modules/catalog/catalog.module";
import { PostsModule } from "@/modules/post/posts.module";
import { ChatModule } from "@/modules/chat/chat.module";
import { RentModule } from "@/modules/rent/rent.module";
import { ReviewModule } from "@/modules/review/review.module";

@Module({
  imports: [
    PostgresDatabaseProviderModule,
    InMemoryCacheModule,
    MailModule,
    UsersModule,
    AuthModule,
    CatalogModule,
    PostsModule,
    RentModule,
    ReviewModule,
    ChatModule,

    ConfigModule.forRoot({
      isGlobal: true,
      load: [],
    }),
    BullModule.forRoot({
      url: process.env.REDIS_URL,
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [global_config],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
