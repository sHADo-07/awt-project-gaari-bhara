import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostsModule } from "@/modules/post/posts.module";
import { RentStatusHistoryModule } from "@/modules/rent_status_history/rent-status-history.module";
import { UsersModule } from "@/modules/users/users.module";
import { Rent } from "@/modules/rent/entities/rent.entity";
import { BookedDatesController, RentController } from "@/modules/rent/rent.controller";
import { RentService } from "@/modules/rent/rent.service";

@Module({
  imports: [TypeOrmModule.forFeature([Rent]), PostsModule, UsersModule, RentStatusHistoryModule],
  controllers: [RentController, BookedDatesController],
  providers: [RentService],
  exports: [RentService],
})
export class RentModule {}
