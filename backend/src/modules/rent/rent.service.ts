import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, In, LessThan, Repository } from "typeorm";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { Role } from "@/common/enums/role.enum";
import { todayInDhaka } from "@/common/utilities/dates";
import { Post } from "@/modules/post/entities/post.entity";
import { PostRentStatus, PostStatus, PostType } from "@/modules/post/posts.constants";
import { PostsService } from "@/modules/post/posts.service";
import { RentStatusHistory } from "@/modules/rent_status_history/entities/rent-status-history.entity";
import { UsersService } from "@/modules/users/users.service";
import { CreateRentDto } from "./dto/rent.dto";
import { Rent } from "./entities/rent.entity";
import { canChangeRentStatus, RentStatus } from "./rent.constants";

const NEXT_STATUS = {
  confirm: RentStatus.CONFIRMED,
  decline: RentStatus.DECLINED,
  cancel: RentStatus.CANCELLED,
  handover: RentStatus.ONGOING,
  end: RentStatus.ENDED,
} as const;

type RentAction = keyof typeof NEXT_STATUS;

const ACTIONS = Object.keys(NEXT_STATUS) as RentAction[];
const BOOKED = [RentStatus.CONFIRMED, RentStatus.ONGOING];

@Injectable()
export class RentService {
  constructor(
    @InjectRepository(Rent)
    private readonly rentRepository: Repository<Rent>,
    private readonly dataSource: DataSource,
    private readonly postsService: PostsService,
    private readonly usersService: UsersService,
  ) {}

  private isAdmin(user: AuthUser): boolean {
    return user.roles.includes(Role.ADMIN);
  }

  private isParticipant(rent: Rent, user: AuthUser): boolean {
    return rent.owner_id === user.id || rent.renter_id === user.id;
  }

  private checkAccess(rent: Rent, user: AuthUser): void {
    if (!this.isParticipant(rent, user) && !this.isAdmin(user)) {
      throw new ForbiddenException("You cannot view this rent");
    }
  }

  private checkAction(rent: Rent, userId: string, action: RentAction, postAuthorId: string): void {
    if (action === "confirm" || action === "decline") {
      if (postAuthorId !== userId) throw new ForbiddenException("Only the post author can respond to the request");
    } else if (action === "cancel") {
      if (rent.owner_id !== userId && rent.renter_id !== userId) {
        throw new ForbiddenException("Only the owner or renter can cancel");
      }
    } else if (action === "handover") {
      if (rent.owner_id !== userId) throw new ForbiddenException("Only the owner can hand over the vehicle");
    } else if (rent.renter_id !== userId) {
      throw new ForbiddenException("Only the renter can end the rent");
    }
  }

  private canDo(rent: Rent, userId: string, action: RentAction, postAuthorId: string): boolean {
    if (!canChangeRentStatus(rent.status, NEXT_STATUS[action])) return false;
    try {
      this.checkAction(rent, userId, action, postAuthorId);
      return true;
    } catch {
      return false;
    }
  }

  private overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
    return aStart <= bEnd && bStart <= aEnd;
  }

  private async updatePostRentStatus(manager: EntityManager, post: Post): Promise<void> {
    const active = await manager.getRepository(Rent).find({
      where: { post_id: post.id, status: In(BOOKED) },
    });

    post.rentStatus = active.some((rent) => rent.status === RentStatus.ONGOING)
      ? PostRentStatus.ON_RENT
      : active.length > 0
        ? PostRentStatus.BOOKED
        : PostRentStatus.OPEN;

    await manager.getRepository(Post).save(post);
  }

  private async recordStatusChange(
    manager: EntityManager,
    rent: Rent,
    oldStatus: RentStatus | null,
    userId: string | null,
    note?: string,
  ): Promise<void> {
    const entry = manager.getRepository(RentStatusHistory).create({
      rent_id: rent.id,
      old_status: oldStatus,
      new_status: rent.status,
      changed_by: userId,
      note: note ?? null,
    });
    await manager.getRepository(RentStatusHistory).save(entry);
  }

  async startRent(user: AuthUser, dto: CreateRentDto) {
    if (dto.end_date < dto.start_date) throw new BadRequestException("End date cannot be before start date");
    if (dto.start_date < todayInDhaka()) throw new BadRequestException("Start date cannot be in the past");

    const rent = await this.dataSource.transaction(async (manager) => {
      const post = await manager.getRepository(Post).findOne({
        where: { id: dto.post_id },
        lock: { mode: "pessimistic_write" },
      });
      if (!post) throw new NotFoundException("Post not found");
      if (post.status !== PostStatus.ACTIVE) throw new ConflictException("Post is not active");
      if (post.authorId === user.id) throw new ForbiddenException("You cannot rent your own post");

      const renterStarts = post.postType === PostType.OFFER && user.roles.includes(Role.RENTER);
      const ownerStarts = post.postType === PostType.REQUEST && user.roles.includes(Role.OWNER);
      if (!renterStarts && !ownerStarts) {
        throw new ForbiddenException("Only renters can start OFFER rents and owners can start REQUEST rents");
      }
      if (post.postType === PostType.OFFER && (
        (post.dateFrom && dto.start_date < post.dateFrom) ||
        (post.dateTo && dto.end_date > post.dateTo)
      )) {
        throw new BadRequestException("Rent dates must be within the offered dates");
      }

      const ownerId = renterStarts ? post.authorId : user.id;
      const renterId = renterStarts ? user.id : post.authorId;
      const rents = manager.getRepository(Rent);

      const previous = await rents.findOne({
        where: { post_id: post.id, started_by: user.id, start_date: dto.start_date, end_date: dto.end_date, status: RentStatus.PENDING },
      });
      if (previous) return previous;

      const existing = await rents.find({
        where: { post_id: post.id, status: In(BOOKED) },
      });
      if (existing.some((rent) => this.overlaps(rent.start_date, rent.end_date, dto.start_date, dto.end_date))) {
        throw new ConflictException("These dates are already booked");
      }

      const now = new Date();
      const rent = rents.create({
        post_id: post.id,
        owner_id: ownerId,
        renter_id: renterId,
        started_by: user.id,
        start_date: dto.start_date,
        end_date: dto.end_date,
        agreed_price: dto.agreed_price ?? null,
        status: RentStatus.PENDING,
        owner_confirmed_at: user.id === ownerId ? now : null,
        renter_confirmed_at: user.id === renterId ? now : null,
        handed_over_at: null,
        ended_at: null,
      });
      const saved = await rents.save(rent);
      await this.recordStatusChange(manager, saved, null, user.id, "Rent requested");
      return saved;
    });
    return this.presentOne(rent, user);
  }

  private async moveRent(id: string, user: AuthUser, action: RentAction, note?: string) {
    const target = NEXT_STATUS[action];
    const userId = user.id;

    const moved = await this.dataSource.transaction(async (manager) => {
      const rents = manager.getRepository(Rent);
      const reference = await rents.findOne({ where: { id } });
      if (!reference) throw new NotFoundException("Rent not found");

      const post = await manager.getRepository(Post).findOne({
        where: { id: reference.post_id },
        lock: { mode: "pessimistic_write" },
      });
      if (!post) throw new NotFoundException("Post not found");

      const rent = await rents.findOne({ where: { id }, lock: { mode: "pessimistic_write" } });
      if (!rent || rent.post_id !== post.id) throw new NotFoundException("Rent not found");
      this.checkAction(rent, userId, action, post.authorId);

      if (rent.status === target) return rent;
      if (!canChangeRentStatus(rent.status, target)) {
        throw new ConflictException(`Cannot ${action} a rent with status ${rent.status}`);
      }
      if (action === "confirm" && post.status !== PostStatus.ACTIVE) {
        throw new ConflictException("Post is not active");
      }
      if (action === "confirm" && rent.start_date < todayInDhaka()) {
        throw new ConflictException("The start date has passed, so this request cannot be confirmed");
      }

      const oldStatus = rent.status;
      const now = new Date();
      rent.status = target;
      if (action === "confirm") {
        if (rent.owner_id === userId) rent.owner_confirmed_at = now;
        if (rent.renter_id === userId) rent.renter_confirmed_at = now;
      }
      if (action === "handover") rent.handed_over_at = now;
      if (action === "end") rent.ended_at = now;

      await rents.save(rent);
      await this.recordStatusChange(manager, rent, oldStatus, userId, note ?? `Rent ${action}`);

      if (action === "confirm") {
        const pending = await rents.find({ where: { post_id: post.id, status: RentStatus.PENDING } });
        for (const other of pending) {
          if (!this.overlaps(other.start_date, other.end_date, rent.start_date, rent.end_date)) continue;
          other.status = RentStatus.DECLINED;
          await rents.save(other);
          await this.recordStatusChange(manager, other, RentStatus.PENDING, userId, "Another rent was confirmed for these dates");
        }
      }

      await this.updatePostRentStatus(manager, post);
      return rent;
    });
    return this.presentOne(moved, user);
  }

  confirmRent(id: string, user: AuthUser, note?: string) {
    return this.moveRent(id, user, "confirm", note);
  }

  declineRent(id: string, user: AuthUser, note?: string) {
    return this.moveRent(id, user, "decline", note);
  }

  cancelRent(id: string, user: AuthUser, note?: string) {
    return this.moveRent(id, user, "cancel", note);
  }

  handoverRent(id: string, user: AuthUser, note?: string) {
    return this.moveRent(id, user, "handover", note);
  }

  endRent(id: string, user: AuthUser, note?: string) {
    return this.moveRent(id, user, "end", note);
  }

  /** A request nobody answered before its start date becomes EXPIRED. */
  private async expireOldRequests(userId: string): Promise<void> {
    const tooOld = { status: RentStatus.PENDING, start_date: LessThan(todayInDhaka()) };
    await this.dataSource.transaction(async (manager) => {
      const rents = await manager.getRepository(Rent).find({
        where: [
          { ...tooOld, owner_id: userId },
          { ...tooOld, renter_id: userId },
        ],
        lock: { mode: "pessimistic_write" },
      });
      for (const rent of rents) {
        rent.status = RentStatus.EXPIRED;
        await manager.getRepository(Rent).save(rent);
        await this.recordStatusChange(manager, rent, RentStatus.PENDING, null, "No answer before the start date");
      }
    });
  }

  /** Adds what the pages need: post card, both names, my possible actions and if I reviewed it. */
  private async present(rents: Rent[], user: AuthUser) {
    const [posts, people, reviewed] = await Promise.all([
      this.postsService.getCards(rents.map((rent) => rent.post_id)),
      this.usersService.getPublicUsers(rents.flatMap((rent) => [rent.owner_id, rent.renter_id])),
      this.findReviewedRents(rents, user.id),
    ]);

    return rents.map((rent) => {
      const post = posts.get(rent.post_id);
      return {
        ...rent,
        post,
        owner: people.get(rent.owner_id),
        renter: people.get(rent.renter_id),
        actions: ACTIONS.filter((action) => post && this.canDo(rent, user.id, action, post.authorId)),
        reviewed_by_me: reviewed.has(rent.id),
      };
    });
  }

  private async presentOne(rent: Rent, user: AuthUser) {
    const [result] = await this.present([rent], user);
    return result;
  }

  private async findReviewedRents(rents: Rent[], userId: string): Promise<Set<string>> {
    const rows: { rent_id: string }[] = await this.dataSource.query(
      `SELECT rent_id FROM reviews WHERE author_id = $1 AND rent_id = ANY($2::uuid[])`,
      [userId, rents.map((rent) => rent.id)],
    );
    return new Set(rows.map((row) => row.rent_id));
  }

  private async findRent(id: string, user: AuthUser): Promise<Rent> {
    const rent = await this.rentRepository.findOne({ where: { id } });
    if (!rent) throw new NotFoundException("Rent not found");
    this.checkAccess(rent, user);
    return rent;
  }

  async getMyRents(user: AuthUser) {
    await this.expireOldRequests(user.id);
    const rents = await this.rentRepository.find({
      where: [{ owner_id: user.id }, { renter_id: user.id }],
      order: { created_at: "DESC" },
    });
    return this.present(rents, user);
  }

  async getRentById(id: string, user: AuthUser) {
    await this.expireOldRequests(user.id);
    return this.presentOne(await this.findRent(id, user), user);
  }

  /** Public: only the dates, never who booked. */
  async getBookedDates(postId: string) {
    return this.rentRepository.find({
      select: { id: false, start_date: true, end_date: true },
      where: { post_id: postId, status: In(BOOKED) },
      order: { start_date: "ASC" },
    });
  }

  async getRentHistory(id: string, user: AuthUser) {
    await this.findRent(id, user);
    const history = await this.dataSource.getRepository(RentStatusHistory).find({
      where: { rent_id: id },
      order: { id: "ASC" },
    });
    const people = await this.usersService.getPublicUsers(
      history.flatMap((entry) => (entry.changed_by ? [entry.changed_by] : [])),
    );
    return history.map((entry) => ({
      ...entry,
      changed_by_name: entry.changed_by ? (people.get(entry.changed_by)?.fullName ?? null) : null,
    }));
  }

  async getParticipantContact(id: string, user: AuthUser) {
    const rent = await this.findRent(id, user);
    if (!this.isParticipant(rent, user)) {
      throw new ForbiddenException("Only rent participants can see contact details");
    }
    if (![...BOOKED, RentStatus.ENDED].includes(rent.status)) {
      throw new ForbiddenException("Contact details are available only after confirmation");
    }

    const otherId = user.id === rent.owner_id ? rent.renter_id : rent.owner_id;
    const other = await this.usersService.findById(otherId);
    if (!other) throw new NotFoundException("Other participant not found");
    return { id: other.id, name: other.fullName, phone: other.phone, email: other.email };
  }
}
