import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Roles } from "@/common/decorators";
import { Role } from "@/common/enums/role.enum";
import { AuthGuard, RolesGuard } from "@/common/guard";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { CreateReviewDto, ReviewVisibilityDto } from "./dto/review.dto";
import { ReviewService } from "./review.service";

@ApiTags("review")
@Controller("reviews")
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Review an ended rent" })
  createReview(@Body() dto: CreateReviewDto, @CurrentUser() user: AuthUser) {
    return this.reviewService.createReview(dto, user);
  }

  @Get()
  @ApiOperation({ summary: "List visible reviews (public)" })
  getReviews() {
    return this.reviewService.getReviews();
  }

  @Get("rent/:rentId")
  @ApiOperation({ summary: "Get visible reviews for a rent (public)" })
  getReviewsByRentId(@Param("rentId", ParseUUIDPipe) rentId: string) {
    return this.reviewService.getReviewsByRentId(rentId);
  }

  @Get("subject/:subjectId")
  @ApiOperation({ summary: "Get visible reviews received by a user (public)" })
  getReviewsBySubjectId(@Param("subjectId", ParseUUIDPipe) subjectId: string) {
    return this.reviewService.getReviewsBySubjectId(subjectId);
  }

  @Get("subject/:subjectId/average")
  @ApiOperation({ summary: "Get a user's average rating (public)" })
  getAverageRatingByUser(@Param("subjectId", ParseUUIDPipe) subjectId: string) {
    return this.reviewService.getAverageRatingByUser(subjectId);
  }

  @Get("post/:postId")
  @ApiOperation({ summary: "Get visible reviews linked to a post (public)" })
  getReviewsByPostId(@Param("postId", ParseUUIDPipe) postId: string) {
    return this.reviewService.getReviewsByPostId(postId);
  }

  @Get("post/:postId/average")
  @ApiOperation({ summary: "Get a post's average rating (public)" })
  getAverageRatingByPost(@Param("postId", ParseUUIDPipe) postId: string) {
    return this.reviewService.getAverageRatingByPost(postId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one visible review (public)" })
  getReviewById(@Param("id", ParseUUIDPipe) id: string) {
    return this.reviewService.getReviewById(id);
  }

  @Patch(":id/hide")
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: "Admin: hide or unhide a review" })
  hideReview(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: ReviewVisibilityDto,
  ) {
    return this.reviewService.hideReview(id, dto.is_hidden);
  }
}
