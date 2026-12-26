import type { Rent } from "@/lib/types";

export function otherSide(rent: Rent, userId: string) {
  return rent.owner_id === userId ? rent.renter : rent.owner;
}
