/** Today in Bangladesh as YYYY-MM-DD, whatever time zone the server runs in. */
export function todayInDhaka(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}
