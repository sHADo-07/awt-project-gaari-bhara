import { IRequest } from "@/common/interfaces/request.interface";

/** Takes the token out of "Authorization: Bearer <token>". */
export function getBearerToken(req: IRequest) {
  const [type, token] = req.headers.authorization?.split(" ") ?? [];
  return type === "Bearer" ? token : undefined;
}
