import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { env } from "@/config/app.config";
import { AuthController } from "@/modules/auth/auth.controller";
import { AuthService } from "@/modules/auth/auth.service";
import { LoginLimitService } from "@/modules/auth/login-limit.service";
import { UsersModule } from "@/modules/users/users.module";

// Global, because AuthGuard is used in every module and needs AuthService.
@Global()
@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: env.JWT_BEARER_SECRET,
      signOptions: { expiresIn: env.JWT_TTL },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LoginLimitService],
  exports: [AuthService],
})
export class AuthModule {}
