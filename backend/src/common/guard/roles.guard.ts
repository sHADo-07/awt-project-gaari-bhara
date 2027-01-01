import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "@/common/decorators/roles.decorator";
import { Role } from "@/common/enums/role.enum";
import { IRequest } from "@/common/interfaces/request.interface";

/** Use it after AuthGuard. It checks the roles written in @Roles(...). */
@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger("Security");

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const allowedRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowedRoles) return true;

    const req: IRequest = context.switchToHttp().getRequest();
    const isAllowed = allowedRoles.some((role) => req.user?.roles.includes(role));
    if (!isAllowed) {
      this.logger.warn(`User ${req.user?.id} was refused at ${req.method} ${req.path}`);
      throw new ForbiddenException("You do not have permission");
    }
    return true;
  }
}
