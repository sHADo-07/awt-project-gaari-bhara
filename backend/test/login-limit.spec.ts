import { LoginLimitService } from "../src/modules/auth/login-limit.service";

const MINUTE = 60_000;

describe("LoginLimitService", () => {
  let limit: LoginLimitService;
  const tryTimes = (count: number, key = "a@example.com") => {
    for (let i = 0; i < count; i++) limit.countTry(key);
  };

  beforeEach(() => {
    jest.useFakeTimers();
    limit = new LoginLimitService();
  });
  afterEach(() => jest.useRealTimers());

  it("allows 5 tries and refuses the next one", () => {
    expect(() => tryTimes(5)).not.toThrow();
    expect(() => tryTimes(1)).toThrow(/wait 5 minutes/);
  });

  it("opens again after 5 minutes", () => {
    tryTimes(5);
    jest.advanceTimersByTime(4 * MINUTE);
    expect(() => tryTimes(1)).toThrow();
    jest.advanceTimersByTime(1 * MINUTE);
    expect(() => tryTimes(5)).not.toThrow();
  });

  it("starts from zero after a right password", () => {
    tryTimes(4);
    limit.clear("a@example.com");
    expect(() => tryTimes(5)).not.toThrow();
  });

  it("counts every key alone", () => {
    tryTimes(5, "a@example.com");
    expect(() => tryTimes(1, "b@example.com")).not.toThrow();
  });
});
