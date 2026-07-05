import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, CheckCheck, Trash2, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

// ---------------------------------------------------------------------------
// Part 19 — Notifications & Alerts
// A live notification bell. Reads the signed-in user's notifications, shows an
// unread count, supports mark-as-read / mark-all / delete, and updates in real
// time via the dc_notifications realtime publication.
// ---------------------------------------------------------------------------

export interface DcNotification {
  id: string;
  type: string;
  title: string;
  message: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

interface Props {
  userId?: string;
}

export default function NotificationBell({ userId }: Props) {
  const [items, setItems] = useState<DcNotification[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('dc_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setItems(data as DcNotification[]);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    load();
    const channel = supabase
      .channel('dc_notifications_feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'dc_notifications', filter: `user_id=eq.${userId}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, load]);

  const unread = items.filter((i) => !i.read).length;

  const markRead = async (id: string) => {
    await supabase.from('dc_notifications').update({ read: true }).eq('id', id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  };

  const markAll = async () => {
    if (!userId) return;
    await supabase.from('dc_notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
    setItems((prev) => prev.map((i) => ({ ...i, read: true })));
    toast.success('All notifications marked as read');
  };

  const remove = async (id: string) => {
    await supabase.from('dc_notifications').delete().eq('id', id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  if (!userId) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-8 w-8">
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-mono font-bold text-primary-foreground">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <span className="font-mono text-xs font-semibold">Notifications</span>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="h-6 text-[10px] font-mono gap-1" onClick={markAll}>
              <CheckCheck className="w-3 h-3" /> Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground font-mono">
              <Inbox className="w-5 h-5 mx-auto mb-2 opacity-50" />
              No notifications yet
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`px-3 py-2.5 text-xs font-mono group ${n.read ? 'opacity-60' : 'bg-primary/5'}`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      className="flex-1 text-left"
                      onClick={() => {
                        if (!n.read) markRead(n.id);
                        if (n.link) window.location.assign(n.link);
                      }}
                    >
                      <div className="font-semibold flex items-center gap-1.5">
                        {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                        {n.title}
                      </div>
                      {n.message && <div className="text-muted-foreground mt-0.5">{n.message}</div>}
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </div>
                    </button>
                    <button
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                      onClick={() => remove(n.id)}
                      aria-label="Delete notification"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

// Helper to create a notification for a user from anywhere in the app.
// Cross-user notifications are routed through the trusted SECURITY DEFINER
// `create_notification` function, which authorizes the relationship and
// sanitizes/truncates the content server-side. This prevents users from
// injecting arbitrary title/message/link content into other users' feeds.
export async function notify(opts: {
  userId: string;
  type?: string;
  title: string;
  message?: string;
  link?: string;
}) {
  await supabase.rpc('create_notification', {
    _user_id: opts.userId,
    _type: opts.type ?? 'general',
    _title: opts.title,
    _message: opts.message ?? null,
    _link: opts.link ?? null,
  });
}
