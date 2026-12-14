import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui class merger. Note: documents/planning uses `@/lib/utils` as the single source. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
