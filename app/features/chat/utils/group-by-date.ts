import type { Conversation } from "../types";

const DAY_MS = 86_400_000;

export interface ConversationGroup {
  label: string;
  items: Conversation[];
}

/** Nhóm hội thoại theo Hôm nay / 7 ngày qua / Cũ hơn, bỏ nhóm rỗng. */
export function groupConversationsByDate(list: Conversation[], now = Date.now()): ConversationGroup[] {
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  const startOfWeek = startOfToday - 6 * DAY_MS;

  const groups: ConversationGroup[] = [
    { label: "Hôm nay", items: [] },
    { label: "7 ngày qua", items: [] },
    { label: "Cũ hơn", items: [] },
  ];
  for (const c of list) {
    if (c.updatedAt >= startOfToday) groups[0].items.push(c);
    else if (c.updatedAt >= startOfWeek) groups[1].items.push(c);
    else groups[2].items.push(c);
  }
  return groups.filter((g) => g.items.length > 0);
}
