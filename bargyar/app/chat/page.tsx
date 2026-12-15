import type { Metadata } from 'next';
import ChatPanel from '@/components/ChatPanel';

export const metadata: Metadata = {
  title: 'گفتگو با دستیار',
  description: 'از دستیار برگ‌یار درباره‌ی بیماری‌ها و آفات گیاهان بپرسید.',
  alternates: { canonical: '/chat' },
};

export default function ChatPage() {
  return (
    <main className="ba-app">
      <div className="wrap">
        <ChatPanel variant="page" />
      </div>
    </main>
  );
}
