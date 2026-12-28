import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, Send } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import Avatar from "../components/common/Avatar";
import { api, getSocket } from "../utils/api";
import { formatRelativeTime, toProfileView } from "../utils/format";

const Chats = () => {
  const [searchParams] = useSearchParams();
  const targetUserId = searchParams.get("user");
  const me = useSelector((state) => state.user.data);
  const onlineUsers = useSelector((state) => state.app.onlineUsers);

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messagesByUser, setMessagesByUser] = useState({});
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(Boolean(targetUserId));
  const messagesRef = useRef(null);

  const loadConversations = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await api.get("/messages/conversations");
      const list = (res.data?.conversations || []).map((item) => {
        const userView = toProfileView(item.user);
        return {
          id: userView.id,
          name: userView.name,
          initials: userView.initials,
          color: userView.color,
          avatarUrl: userView.avatarUrl,
          badge: item.badge,
          time: formatRelativeTime(item.lastMessageAt),
          preview: item.lastMessage || "Say hi to start chatting!",
        };
      });

      // Ensure ?user=<id> appears in sidebar even if not yet connected
      if (targetUserId && !list.some((c) => c.id === targetUserId)) {
        try {
          const userRes = await api.get(`/user/${targetUserId}`);
          if (userRes.data?.user) {
            const userView = toProfileView(userRes.data.user);
            list.unshift({
              id: userView.id,
              name: userView.name,
              initials: userView.initials,
              color: userView.color,
              avatarUrl: userView.avatarUrl,
              badge: null,
              time: "",
              preview: "Start a conversation",
            });
          }
        } catch {
          // ignore unavailable target user
        }
      }

      setConversations(list);
      setSelectedId((prev) => {
        if (targetUserId && list.some((c) => c.id === targetUserId)) {
          return targetUserId;
        }
        if (prev && list.some((c) => c.id === prev)) {
          return prev;
        }
        return list[0]?.id || null;
      });
      if (targetUserId && list.some((c) => c.id === targetUserId)) {
        setIsMobileChatOpen(true);
      }
    } finally {
      setLoadingList(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Fetch history for selected conversation
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoadingMessages(true);
    api
      .get(`/messages/${selectedId}`)
      .then((res) => {
        if (!active) return;
        setMessagesByUser((prev) => ({
          ...prev,
          [selectedId]: res.data?.messages || [],
        }));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingMessages(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  // Real-time incoming messages via Socket.IO
  useEffect(() => {
    if (!me?._id) return;
    const socket = getSocket();

    const handleNewMessage = (msg) => {
      if (!msg?._id) return;
      const myId = String(me._id);
      const otherId =
        String(msg.senderId) === myId
          ? String(msg.receiverId)
          : String(msg.senderId);

      setMessagesByUser((prev) => {
        const current = prev[otherId] || [];
        if (current.some((m) => String(m._id) === String(msg._id))) return prev;
        return { ...prev, [otherId]: [...current, msg] };
      });

      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === otherId);
        if (idx === -1) {
          loadConversations();
          return prev;
        }
        const updated = {
          ...prev[idx],
          preview: msg.message,
          time: "now",
        };
        const rest = prev.filter((_, i) => i !== idx);
        return [updated, ...rest];
      });
    };

    socket.on("newMessage", handleNewMessage);
    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [me?._id, loadConversations]);

  const selectedConversation = conversations.find((c) => c.id === selectedId);
  const currentMessages = selectedId ? messagesByUser[selectedId] || [] : [];

  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selectedId, currentMessages.length]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || sending) return;

    setDraft("");
    setSending(true);

    const appendIfNew = (msg) => {
      if (!msg?._id) return;
      setMessagesByUser((prev) => {
        const existing = prev[selectedId] || [];
        if (existing.some((m) => String(m._id) === String(msg._id))) return prev;
        return { ...prev, [selectedId]: [...existing, msg] };
      });
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === selectedId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx], preview: text, time: "now" };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      });
    };

    const socket = getSocket();
    if (socket.connected) {
      socket.emit(
        "sendMessage",
        { receiverId: selectedId, message: text },
        (ack) => {
          setSending(false);
          if (ack?.success && ack.message) {
            appendIfNew(ack.message);
          }
        }
      );
    } else {
      try {
        const res = await api.post(`/messages/${selectedId}`, { message: text });
        if (res.data?.message) appendIfNew(res.data.message);
      } finally {
        setSending(false);
      }
    }
  };

  const isSelectedOnline = selectedId ? onlineUsers.includes(selectedId) : false;

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <Sidebar />
      <Topbar />

      <main className="flex h-[calc(100dvh-68px)] flex-col pt-16 lg:ml-[237px] lg:h-[100dvh] lg:pb-8">
        <div className="mx-auto flex min-h-0 w-full max-w-[1228px] flex-1 flex-col px-4 sm:px-6 lg:px-8">
          <div
            className={`mb-5 shrink-0 pt-3 sm:pt-4 ${
              isMobileChatOpen ? "hidden md:block" : ""
            }`}
          >
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#c0ab91]">
              CHATS
            </p>
            <h1 className="mt-1 font-[Space_Grotesk] text-3xl font-semibold tracking-tight text-[#f3eee7]">
              ALL YOUR CHATS
            </h1>
          </div>

          <section className="grid min-h-0 flex-1 overflow-hidden rounded-[23px] border border-[#45413c] bg-[#302d29] md:grid-cols-[340px_minmax(0,1fr)]">
            <aside
              className={`${
                isMobileChatOpen ? "hidden" : "flex"
              } min-h-0 flex-col border-b border-[#45413c] p-3 md:flex md:border-b-0 md:border-r`}
            >
              <h2 className="px-2 pb-3 pt-2 text-base font-semibold">
                Conversations
              </h2>
              <div className="chat-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pr-1">
                {loadingList ? (
                  <p className="px-2 py-6 text-center text-xs text-[#aaa39a]">
                    Loading chats…
                  </p>
                ) : conversations.length === 0 ? (
                  <div className="px-3 py-8 text-center">
                    <p className="text-sm font-medium text-[#eee9e2]">
                      No conversations yet
                    </p>
                    <p className="mt-1 text-xs text-[#aaa39a]">
                      Connect with someone to start chatting.
                    </p>
                    <Link
                      to="/connections"
                      className="mt-4 inline-flex rounded-lg bg-[#df6e51] px-3 py-2 text-xs font-semibold text-white hover:bg-[#ec7d60]"
                    >
                      View connections
                    </Link>
                  </div>
                ) : (
                  conversations.map((conversation) => {
                    const isSelected = conversation.id === selectedId;
                    const isOnline = onlineUsers.includes(conversation.id);
                    return (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(conversation.id);
                          setIsMobileChatOpen(true);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors ${
                          isSelected ? "bg-[#5a3c30]" : "hover:bg-[#393631]"
                        }`}
                      >
                        <div className="relative shrink-0">
                          <Avatar
                            src={conversation.avatarUrl}
                            name={conversation.name}
                            color={conversation.color}
                            sizeClass="h-11 w-11"
                            roundedClass="rounded-[14px]"
                            textClass="text-sm font-semibold text-[#2b2522]"
                          />
                          {isOnline && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#302d29] bg-[#7fb895]" />
                          )}
                        </div>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold">
                              {conversation.name}
                            </span>
                            {conversation.badge && (
                              <span className="shrink-0 rounded bg-[#5c5032] px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-[#d5b872]">
                                {conversation.badge}
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-[#c1a795]">
                            {conversation.preview}
                          </span>
                        </span>
                        <span className="self-start pt-1 text-[10px] text-[#b7aaa0]">
                          {conversation.time}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            <div
              className={`${
                isMobileChatOpen ? "flex" : "hidden"
              } min-h-0 flex-col md:flex`}
            >
              {selectedConversation ? (
                <>
                  <header className="flex items-center gap-3 border-b border-[#45413c] px-6 py-[18px]">
                    <button
                      type="button"
                      onClick={() => setIsMobileChatOpen(false)}
                      aria-label="Back to conversations"
                      className="-ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#eee9e2] hover:bg-[#393631] md:hidden"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <Link
                      to={`/profile/${selectedConversation.id}`}
                      className="flex items-center gap-3 hover:opacity-90"
                    >
                      <Avatar
                        src={selectedConversation.avatarUrl}
                        name={selectedConversation.name}
                        color={selectedConversation.color}
                        sizeClass="h-10 w-10"
                        roundedClass="rounded-[13px]"
                        textClass="text-sm font-semibold text-[#2b2522]"
                      />
                      <div>
                        <h2 className="text-sm font-semibold">
                          {selectedConversation.name}
                        </h2>
                        <p
                          className={`text-[10px] font-medium tracking-[0.06em] ${
                            isSelectedOnline ? "text-[#7fb895]" : "text-[#d0bba2]"
                          }`}
                        >
                          {isSelectedOnline ? "ACTIVE NOW" : "LAST SEEN RECENTLY"}
                        </p>
                      </div>
                    </Link>
                  </header>

                  <div
                    ref={messagesRef}
                    className="chat-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-6 before:flex-1 before:content-['']"
                  >
                    {loadingMessages ? (
                      <p className="text-center text-xs text-[#aaa39a]">
                        Loading messages…
                      </p>
                    ) : currentMessages.length === 0 ? (
                      <p className="text-center text-xs text-[#aaa39a]">
                        No messages yet. Say hello to {selectedConversation.name}!
                      </p>
                    ) : (
                      currentMessages.map((msg) => {
                        const isMe = String(msg.senderId) === String(me?._id);
                        return (
                          <div
                            key={msg._id}
                            className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                              isMe
                                ? "self-end rounded-br-md bg-[#df6e51] text-white"
                                : "self-start rounded-tl-md border border-[#4c4842] bg-[#3a3732] text-[#f1ece5]"
                            }`}
                          >
                            {msg.message}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={sendMessage}
                    className="flex gap-2 border-t border-[#45413c] p-5"
                  >
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder="Type a message..."
                      aria-label="Message"
                      className="h-12 min-w-0 flex-1 rounded-xl border border-[#4d4943] bg-[#393631] px-3.5 text-sm text-[#eee9e2] outline-none placeholder:text-[#b5a99d] focus:border-[#a66450]"
                    />
                    <button
                      type="submit"
                      disabled={sending || !draft.trim()}
                      aria-label="Send message"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#df6e51] text-[#241f1c] transition-colors hover:bg-[#ec7d60] disabled:opacity-60"
                    >
                      <Send size={20} strokeWidth={1.8} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center p-8 text-center">
                  <div>
                    <p className="text-base font-semibold text-[#eee9e2]">
                      Select a conversation
                    </p>
                    <p className="mt-1 text-xs text-[#aaa39a]">
                      Choose someone on the left to view your messages.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      <MobileNav />
    </div>
  );
};

export default Chats;
