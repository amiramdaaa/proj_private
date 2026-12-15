import { request, ApiError } from './api';

export { ApiError };

export type ChatRole = 'user' | 'assistant';
export type ChatMessage = { role: ChatRole; content: string };

export type ChatSafety = 'ok' | 'emergency' | 'dose_blocked';

export type ChatReply = {
  reply: string;
  plant_slug: string | null;
  sources: string[];
  safety: ChatSafety;
};

/** POST /api/v1/chat: فقط ۲۰ پیام آخر و هر پیام تا ۲۰۰۰ کاراکتر فرستاده می‌شود (محدودیت بک‌اند). */
export async function sendChat(messages: ChatMessage[], plantSlug?: string | null): Promise<ChatReply> {
  const body = {
    messages: messages.slice(-20).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
    ...(plantSlug ? { plant_slug: plantSlug } : {}),
  };
  return request<ChatReply>('/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
