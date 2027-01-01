import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { getBearerToken } from "@/common/helpers/auth.helper";
import { IRequest } from "@/common/interfaces/request.interface";
import { AuthService } from "@/modules/auth/auth.service";

/** Opens the route only for a logged-in user, and puts that user on the request. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const req: IRequest = context.switchToHttp().getRequest();
    const token = getBearerToken(req);
    if (!token) throw new UnauthorizedException("Please log in first");

    req.user = await this.authService.checkToken(token);
    return true;
  }
}
