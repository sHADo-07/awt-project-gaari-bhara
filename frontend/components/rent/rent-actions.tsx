import { ConfirmButton } from "@/components/ui/confirm-button";
import type { ButtonVariant } from "@/components/ui/button";
import type { Rent, RentAction } from "@/lib/types";
import { changeRent } from "./actions";

type Copy = { label: string; variant: ButtonVariant; title: string; text: string };

const COPY: Record<RentAction, Copy> = {
  confirm: {
    label: "Confirm rent",
    variant: "primary",
    title: "Confirm this rent?",
    text: "Both sides will see each other's phone number. Other requests for the same days are declined.",
  },
  decline: {
    label: "Decline",
    variant: "outline",
    title: "Decline this rent?",
    text: "The other person will see that you declined. You cannot undo this.",
  },
  handover: {
    label: "Vehicle handed over",
    variant: "primary",
    title: "Did you hand over the vehicle?",
    text: "The rent starts now. After this, it can no longer be cancelled.",
  },
  end: {
    label: "End rent, vehicle returned",
    variant: "primary",
    title: "Did you return the vehicle?",
    text: "The rent ends and both sides can write a review.",
  },
  cancel: {
    label: "Cancel rent",
    variant: "danger",
    title: "Cancel this rent?",
    text: "The days become free again. You cannot undo this.",
  },
};

export function RentActions({ rent }: { rent: Rent }) {
  // Someone who can decline does not need a cancel button too.
  const actions = rent.actions.filter(
    (action) => action !== "cancel" || !rent.actions.includes("decline"),
  );
  return actions.map((action) => (
    <ConfirmButton key={action} {...COPY[action]} action={changeRent.bind(null, rent.id, action)} />
  ));
}
