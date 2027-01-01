import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { env } from "@/config/app.config";
import { MailService } from "@/mails/mail.service";
import { ChangePasswordDto } from "@/modules/auth/dto/change-password.dto";
import { LoginDto } from "@/modules/auth/dto/login.dto";
import { RegisterDto } from "@/modules/auth/dto/register.dto";
import { LoginLimitService } from "@/modules/auth/login-limit.service";
import { User, UserStatus } from "@/modules/users/entities/user.entity";
import { UsersService } from "@/modules/users/users.service";

const BCRYPT_ROUNDS = 12;

interface TokenPayload {
  sub: string; // user id
  roles: string[]; // the website reads it to choose the home page
  version: number; // must be the same as token_version of the user
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger("Security");

  // Compared when the email is unknown, so both answers take the same time.
  private readonly fakeHash = bcrypt.hashSync("no user has this password", BCRYPT_ROUNDS);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly loginLimit: LoginLimitService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      role: dto.role,
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
    });
    void this.mailService.sendWelcome(user.email, user.fullName);
    this.logger.log(`New ${user.role} account ${user.id}`);
    return this.usersService.toProfile(user);
  }

  async login(dto: LoginDto) {
    this.loginLimit.countTry(dto.email);

    const user = await this.usersService.findByEmailWithPassword(dto.email);
    const passwordOk = await bcrypt.compare(dto.password, user?.passwordHash ?? this.fakeHash);
    if (!user || !passwordOk) {
      this.logger.warn(`Login failed for ${user ? `user ${user.id}` : "an unknown email"}`);
      throw new UnauthorizedException("Invalid email or password");
    }

    this.loginLimit.clear(dto.email);
    this.checkActive(user);

    const payload: TokenPayload = {
      sub: user.id,
      roles: [user.role],
      version: user.tokenVersion,
    };
    this.logger.log(`User ${user.id} logged in`);
    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: "Bearer",
      expiresIn: env.JWT_TTL,
      user: this.usersService.toProfile(user),
    };
  }

  /** AuthGuard calls it on every protected request. */
  async checkToken(token: string): Promise<AuthUser> {
    const payload = await this.readToken(token);
    const user = await this.usersService.findById(payload.sub);
    if (!user) throw new UnauthorizedException("This user no longer exists");

    this.checkActive(user);
    if (user.tokenVersion !== payload.version) {
      throw new UnauthorizedException("You are logged out. Please log in again.");
    }
    return { id: user.id, email: user.email, roles: [user.role] };
  }

  async logout(userId: string) {
    await this.usersService.endSessions(userId);
    this.logger.log(`User ${userId} logged out`);
    return { message: "Logged out" };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    this.loginLimit.countTry(userId);

    const user = await this.usersService.findByIdWithPassword(userId);
    const passwordOk = user && (await bcrypt.compare(dto.currentPassword, user.passwordHash));
    if (!passwordOk) throw new UnauthorizedException("The current password is wrong");
    this.loginLimit.clear(userId);

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException("The new password must be different from the current password");
    }

    await this.usersService.setPassword(userId, await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS));
    await this.usersService.endSessions(userId);
    this.logger.log(`User ${userId} changed the password`);
    return { message: "Password changed. Please log in again." };
  }

  private async readToken(token: string) {
    try {
      return await this.jwtService.verifyAsync<TokenPayload>(token);
    } catch {
      throw new UnauthorizedException("Your login is not valid or has expired");
    }
  }

  private checkActive(user: User) {
    if (user.status === UserStatus.SUSPENDED) {
      throw new ForbiddenException("Your account is suspended. Please contact an admin.");
    }
  }
}
