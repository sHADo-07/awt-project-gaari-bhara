import { HttpException, HttpStatus, Injectable } from "@nestjs/common";

const MAX_TRIES = 5;
const WAIT_MINUTES = 5;
const MAX_ENTRIES = 10_000;

/**
 * Stops password guessing. After 5 wrong passwords in a row, the same key
 * (an email or a user id) must wait 5 minutes. A right password clears it.
 * The numbers live in memory, so a restart of the server clears them too.
 */
@Injectable()
export class LoginLimitService {
  private readonly entries = new Map<string, { tries: number; endsAt: number }>();

  /** Call it before the password is checked, so many requests at once also count. */
  countTry(key: string) {
    const now = Date.now();
    const entry = this.entries.get(key);
    const tries = entry && entry.endsAt > now ? entry.tries : 0;

    if (tries >= MAX_TRIES) {
      throw new HttpException(
        `Too many wrong passwords. Please wait ${WAIT_MINUTES} minutes and try again.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (this.entries.size >= MAX_ENTRIES) this.entries.clear();
    this.entries.set(key, { tries: tries + 1, endsAt: now + WAIT_MINUTES * 60_000 });
  }

  clear(key: string) {
    this.entries.delete(key);
  }
}
