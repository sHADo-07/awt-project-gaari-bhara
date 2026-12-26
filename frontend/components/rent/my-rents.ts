import "server-only";
import { cache } from "react";
import { api } from "@/lib/api";
import type { Rent } from "@/lib/types";

export const getMyRents = cache(() => api<Rent[]>("/rents/my"));
