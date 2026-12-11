// HELPER COMPONENT: Chat Card with WhatsApp style unread badge (Netflix Dark Theme)
export const ChatCard = ({ chat, currentUser, onSelect }) => {
  const other = chat.participants?.find(p => (p._id || p).toString() !== currentUser?._id?.toString());
  
  const currentUserId = currentUser?._id?.toString();
  const unread = chat.unreadCount?.[currentUserId] || 
                 (chat.unreadCount instanceof Map ? chat.unreadCount.get(currentUserId) : 0) || 0;

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const isAdmin = other?.role === 'ADMIN';

  return (
    <div
      onClick={() => onSelect(chat)}
      className="p-3 rounded-2xl hover:bg-subtle cursor-pointer transition flex items-center gap-3.5 group"
    >
      <div className={`relative w-12 h-12 rounded-full flex items-center justify-center font-semibold text-base shrink-0 ${
        isAdmin ? 'bg-brand text-white' : 'bg-brand-soft text-brand-dark'
      }`}>
        {other?.firstName?.[0] || (isAdmin ? 'S' : '?')}
      </div>

      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="flex justify-between items-center gap-2 mb-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <p className="font-semibold text-sm text-ink truncate">
              {other?.firstName} {other?.lastName}
            </p>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 capitalize ${
              isAdmin ? 'bg-brand-soft text-brand-dark' : 'bg-subtle text-ink-muted'
            }`}>
              {isAdmin ? 'Support' : (other?.role || 'User').toLowerCase()}
            </span>
          </div>
          {chat.lastMessageAt && (
            <span className={`text-xs shrink-0 ${unread > 0 ? 'text-brand font-semibold' : 'text-ink-faint'}`}>
              {formatTime(chat.lastMessageAt)}
            </span>
          )}
        </div>

        <div className="flex justify-between items-center gap-2">
          <p className={`text-sm truncate ${unread > 0 ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
            {chat.lastMessage || "Say hello to start the conversation"}
          </p>
          {unread > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-brand text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
