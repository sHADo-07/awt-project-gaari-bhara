import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { IRequest } from "@/common/interfaces/request.interface";

/** The logged-in user. Use it only on a route with AuthGuard. */
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const req: IRequest = context.switchToHttp().getRequest();
  return req.user;
});
