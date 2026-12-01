export function AnnouncementBar({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <div className="bg-brand text-brand-contrast">
      <ul className="mx-auto flex max-w-7xl items-center justify-center gap-10 px-4 py-2 text-center text-xs tracking-wide">
        {messages.map((message, i) => (
          <li key={message} className={i > 0 ? "hidden md:block" : undefined}>
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
}
