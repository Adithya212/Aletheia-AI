import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getPriorityText(priority: number) {
  switch (priority) {
    case 1:
      return "1 - Critical";
    case 2:
      return "2 - High";
    case 3:
      return "3 - Medium";
    case 4:
      return "4 - Low";
    default:
      return "Unknown";
  }
}
