import { motion, AnimatePresence } from 'framer-motion';
import { Mail } from 'lucide-react';
import { ActionCenterData, Message } from '../../types';

interface Props {
  data: ActionCenterData;
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function MessageRow({ message, index }: { message: Message; index: number }) {
  return (
    <motion.div
      key={message.id}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      transition={{ delay: index * 0.05 }}
      className={`flex items-start justify-between gap-3 py-2.5 ${
        message.read ? 'opacity-60' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {!message.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
          )}
          <p className={`text-sm truncate ${message.read ? 'font-normal text-zinc-600' : 'font-semibold text-zinc-900'}`}>
            {message.from}
          </p>
        </div>
        <p className="text-xs text-zinc-500 truncate mt-0.5">{message.subject}</p>
        <p className="text-xs text-zinc-400 truncate">{message.preview}</p>
      </div>
      <span className="text-[11px] text-zinc-400 shrink-0 mt-0.5">{formatTime(message.receivedAt)}</span>
    </motion.div>
  );
}

export function MessagesPanel({ data }: Props) {
  const { messages, unreadCount } = data;
  const unread = messages.filter((m) => !m.read);
  const read = messages.filter((m) => m.read);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 space-y-4">
      {/* Header with unread count */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900">Messages</h3>
        {unreadCount > 0 && (
          <div className="flex items-center gap-1.5 bg-sky-50 border border-sky-100 rounded-lg px-2.5 py-1">
            <Mail size={12} className="text-sky-600" />
            <span className="text-xs font-semibold text-sky-700">{unreadCount} unread</span>
          </div>
        )}
      </div>

      {/* Message list */}
      <div className="divide-y divide-zinc-100">
        <AnimatePresence mode="wait">
          {unread.map((msg, i) => (
            <MessageRow key={msg.id} message={msg} index={i} />
          ))}
          {read.length > 0 && (
            <>
              {unread.length > 0 && (
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest py-2">
                  Read
                </p>
              )}
              {read.map((msg, i) => (
                <MessageRow key={msg.id} message={msg} index={unread.length + i} />
              ))}
            </>
          )}
        </AnimatePresence>

        {messages.length === 0 && (
          <p className="text-sm text-zinc-400 py-4 text-center">No messages</p>
        )}
      </div>
    </div>
  );
}
