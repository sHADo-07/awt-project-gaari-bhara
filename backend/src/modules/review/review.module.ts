import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostsModule } from "@/modules/post/posts.module";
import { Rent } from "@/modules/rent/entities/rent.entity";
import { UsersModule } from "@/modules/users/users.module";
import { Review } from "@/modules/review/entities/review.entity";
import { ReviewController } from "@/modules/review/review.controller";
import { ReviewService } from "@/modules/review/review.service";

@Module({
  imports: [TypeOrmModule.forFeature([Review, Rent]), PostsModule, UsersModule],
  controllers: [ReviewController],
  providers: [ReviewService],
  exports: [ReviewService],
})
export class ReviewModule {}
