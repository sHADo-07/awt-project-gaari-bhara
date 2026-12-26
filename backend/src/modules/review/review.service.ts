import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOptionsWhere, In, Repository } from "typeorm";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { PostsService } from "@/modules/post/posts.service";
import { Rent } from "@/modules/rent/entities/rent.entity";
import { RentStatus } from "@/modules/rent/rent.constants";
import { UsersService } from "@/modules/users/users.service";
import { CreateReviewDto } from "./dto/review.dto";
import { Review } from "./entities/review.entity";

const LIST_LIMIT = 50;

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Rent)
    private readonly rentRepository: Repository<Rent>,
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
  ) {}

  async getReviews() {
    return this.present(await this.findVisible({}, LIST_LIMIT));
  }

  async getReviewById(id: string) {
    const [review] = await this.findVisible({ id });
    if (!review) throw new NotFoundException("Review not found");
    return this.presentOne(review);
  }

  async getReviewsByRentId(rentId: string) {
    return this.present(await this.findVisible({ rent_id: rentId }, LIST_LIMIT));
  }

  async getReviewsBySubjectId(subjectId: string) {
    return this.present(await this.findVisible({ subject_id: subjectId }, LIST_LIMIT));
  }

  async getReviewsByPostId(postId: string) {
    return this.present(await this.findByPost(postId, LIST_LIMIT));
  }

  async getAverageRatingByUser(userId: string) {
    const reviews = await this.findVisible({ subject_id: userId });
    return { userId, ...this.calculateAverage(reviews) };
  }

  async getAverageRatingByPost(postId: string) {
    return { postId, ...this.calculateAverage(await this.findByPost(postId)) };
  }

  private findVisible(where: FindOptionsWhere<Review>, take?: number) {
    return this.reviewRepository.find({
      where: { ...where, is_hidden: false },
      order: { created_at: "DESC" },
      take,
    });
  }

  private async findByPost(postId: string, take?: number) {
    const post = await this.postsService.findByIdForModules(postId);
    if (!post) throw new NotFoundException("Post not found");

    const rents = await this.rentRepository.find({ where: { post_id: postId } });
    if (rents.length === 0) return [];
    return this.findVisible({ rent_id: In(rents.map((rent) => rent.id)) }, take);
  }

  private calculateAverage(reviews: Review[]) {
    const ratingCounts = [1, 2, 3, 4, 5].map((star) => reviews.filter((review) => review.rating === star).length);
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return {
      averageRating: reviews.length ? Number((total / reviews.length).toFixed(2)) : 0,
      reviewCount: reviews.length,
      ratingCounts,
    };
  }

  /** Adds the names and the post title, so the page can show who wrote it and about what. */
  private async present(reviews: Review[]) {
    const rents = await this.rentRepository.findBy({ id: In(reviews.map((review) => review.rent_id)) });
    const postOfRent = new Map(rents.map((rent) => [rent.id, rent.post_id]));
    const [people, posts] = await Promise.all([
      this.usersService.getPublicUsers(reviews.flatMap((review) => [review.author_id, review.subject_id])),
      this.postsService.getCards([...postOfRent.values()]),
    ]);

    return reviews.map((review) => {
      const post = posts.get(postOfRent.get(review.rent_id) ?? "");
      return {
        ...review,
        author: people.get(review.author_id),
        subject: people.get(review.subject_id),
        post: post ? { id: post.id, title: post.title } : null,
      };
    });
  }

  private async presentOne(review: Review) {
    const [result] = await this.present([review]);
    return result;
  }

  async createReview(dto: CreateReviewDto, user: AuthUser) {
    const rent = await this.rentRepository.findOne({ where: { id: dto.rent_id } });
    if (!rent) throw new NotFoundException("Rent not found");

    if (rent.owner_id !== user.id && rent.renter_id !== user.id) {
      throw new ForbiddenException("Only rent participants can write a review");
    }
    if (rent.status !== RentStatus.ENDED) {
      throw new ConflictException("You can review only after the rent has ended");
    }
    if (!dto.comment.trim()) {
      throw new BadRequestException("Review comment cannot be blank");
    }

    const existing = await this.reviewRepository.findOne({
      where: { rent_id: rent.id, author_id: user.id },
    });
    if (existing) throw new ConflictException("You have already reviewed this rent");

    const subjectId = user.id === rent.owner_id ? rent.renter_id : rent.owner_id;
    const review = this.reviewRepository.create({
      rent_id: rent.id,
      author_id: user.id,
      subject_id: subjectId,
      rating: dto.rating,
      comment: dto.comment.trim(),
      is_hidden: false,
    });

    try {
      return await this.presentOne(await this.reviewRepository.save(review));
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException("You have already reviewed this rent");
      }
      throw error;
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;
    const err = error as { code?: string; driverError?: { code?: string } };
    return err.code === "23505" || err.driverError?.code === "23505";
  }

  async hideReview(id: string, isHidden: boolean) {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) throw new NotFoundException("Review not found");

    review.is_hidden = isHidden;
    return this.presentOne(await this.reviewRepository.save(review));
  }
}
