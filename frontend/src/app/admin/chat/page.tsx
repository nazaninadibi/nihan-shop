
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Staff = {
  id: number;
  username: string;
  email: string;
  role?: string;
};

type Message = {
  id: number;
  conversation: number;
  sender: number;
  sender_name: string;
  content: string;
  created_at: string;
};

type Conversation = {
  id: number;
  conversation_type: "private" | "group";
  title: string;
  participants: number[];
  participants_names: string[];
  created_by: number | null;
  created_at: string;
  updated_at: string;
  last_message: Message | null;
};

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<number[]>([]);
  const [chatType, setChatType] = useState<"private" | "group">("private");
  const [chatTitle, setChatTitle] = useState("");
  const [error, setError] = useState("");

  const loadConversations = useCallback(async () => {
    try {
      const response = await fetch("/api/chat/conversations/", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("دریافت گفتگوها ناموفق بود.");
      }

      const data = await response.json();
      const items = Array.isArray(data) ? data : data.results || [];

      setConversations(items);

      setSelectedConversation((previous) => {
        if (!previous) return previous;

        const updated = items.find(
          (item: Conversation) => item.id === previous.id
        );

        return updated || previous;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در دریافت گفتگوها"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStaff = async () => {
    try {
      const response = await fetch("/api/chat/conversations/?staff=1", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("دریافت فهرست کارکنان ناموفق بود.");
      }

      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در دریافت کارکنان"
      );
    }
  };

  const loadMessages = useCallback(async (conversationId: number) => {
    try {
      const response = await fetch(
        `/api/chat/conversations/${conversationId}/messages/`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("دریافت پیام‌ها ناموفق بود.");
      }

      const data = await response.json();
      setMessages(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در دریافت پیام‌ها"
      );
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadConversations();
      void loadStaff();
    }, 0);

    const loadCurrentUser = async () => {
      try {
        const response = await fetch("/api/accounts/me/", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const user = await response.json();
        setCurrentUserId(user.id);
      } catch (err) {
        console.error("خطا در دریافت کاربر فعلی:", err);
      }
    };

    void loadCurrentUser();

    return () => clearTimeout(timer);
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedConversation) return;

    const conversationId = selectedConversation.id;

    const initialTimer = setTimeout(() => {
      void loadMessages(conversationId);
    }, 0);

    const interval = setInterval(() => {
      void loadMessages(conversationId);
    }, 5000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [selectedConversation, loadMessages]);

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setError("");
  };

  const createConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (currentUserId === null) {
      setError("اطلاعات کاربر فعلی دریافت نشده است.");
      return;
    }

    if (selectedStaff.length === 0) {
      setError("حداقل یک کارمند را انتخاب کنید.");
      return;
    }

    if (chatType === "private" && selectedStaff.length !== 1) {
      setError("برای گفتگوی خصوصی فقط یک کارمند انتخاب کنید.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const participants = Array.from(
        new Set([currentUserId, ...selectedStaff])
      );

      const response = await fetch("/api/chat/conversations/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation_type: chatType,
          title: chatTitle.trim(),
          participants,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result.detail ||
            result.error ||
            "ساخت گفت‌وگوی جدید ناموفق بود."
        );
      }

      const newConversation = await response.json();

      setShowNewChat(false);
      setSelectedStaff([]);
      setChatTitle("");
      setChatType("private");

      await loadConversations();
      setSelectedConversation(newConversation);
      setMessages([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در ساخت گفتگو"
      );
    } finally {
      setCreating(false);
    }
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedConversation || !messageText.trim() || sending) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await fetch(
        `/api/chat/conversations/${selectedConversation.id}/messages/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: messageText.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("ارسال پیام ناموفق بود.");
      }

      setMessageText("");
      await loadMessages(selectedConversation.id);
      await loadConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در ارسال پیام"
      );
    } finally {
      setSending(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <main dir="rtl" className="min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-800">
            گفتگوی کارکنان
          </h1>

          <button
            type="button"
            onClick={() => {
              setShowNewChat(!showNewChat);
              setError("");
            }}
            className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            {showNewChat ? "بستن" : "گفتگوی جدید +"}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {showNewChat && (
          <form
            onSubmit={createConversation}
            className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 font-bold text-gray-800">
              ایجاد گفت‌وگوی جدید
            </h2>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                نوع گفتگو
              </label>

              <select
                value={chatType}
                onChange={(event) => {
                  setChatType(event.target.value as "private" | "group");
                  setSelectedStaff([]);
                }}
                className="w-full rounded-lg border border-gray-300 p-3 text-sm"
              >
                <option value="private">گفتگوی خصوصی</option>
                <option value="group">گفتگوی گروهی</option>
              </select>
            </div>

            {chatType === "group" && (
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  عنوان گروه
                </label>

                <input
                  type="text"
                  value={chatTitle}
                  onChange={(event) => setChatTitle(event.target.value)}
                  placeholder="عنوان گروه را وارد کنید"
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm"
                />
              </div>
            )}

            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                انتخاب کارکنان
              </label>

              {staff.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                  کارمند دیگری برای انتخاب وجود ندارد.
                </p>
              ) : (
                <div className="max-h-52 space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-3">
                  {staff
                    .filter((person) => person.id !== currentUserId)
                    .map((person) => (
                      <label
                        key={person.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-gray-50"
                      >
                        <input
                          type={chatType === "private" ? "radio" : "checkbox"}
                          name="staff"
                          checked={selectedStaff.includes(person.id)}
                          onChange={() => {
                            if (chatType === "private") {
                              setSelectedStaff([person.id]);
                            } else {
                              setSelectedStaff((previous) =>
                                previous.includes(person.id)
                                  ? previous.filter((id) => id !== person.id)
                                  : [...previous, person.id]
                              );
                            }
                          }}
                        />

                        <span className="text-sm text-gray-800">
                          {person.username}
                        </span>

                        {person.email && (
                          <span className="text-xs text-gray-400">
                            {person.email}
                          </span>
                        )}
                      </label>
                    ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={creating || selectedStaff.length === 0}
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {creating ? "در حال ایجاد..." : "ایجاد گفتگو"}
            </button>
          </form>
        )}

        <div className="grid min-h-[650px] grid-cols-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:grid-cols-3">
          <aside className="border-b border-gray-200 md:col-span-1 md:border-b-0 md:border-l">
            <div className="border-b border-gray-200 p-4">
              <h2 className="font-semibold text-gray-800">
                فهرست گفتگوها
              </h2>
            </div>

            <div className="max-h-[600px] overflow-y-auto">
              {loading ? (
                <p className="p-4 text-sm text-gray-500">
                  در حال دریافت گفتگوها...
                </p>
              ) : conversations.length === 0 ? (
                <p className="p-4 text-sm text-gray-500">
                  هنوز گفتگویی وجود ندارد.
                </p>
              ) : (
                conversations.map((conversation) => {
                  const isSelected =
                    selectedConversation?.id === conversation.id;

                  const conversationTitle =
                    conversation.title ||
                    conversation.participants_names.join("، ") ||
                    `گفتگوی ${conversation.id}`;

                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      onClick={() =>
                        handleSelectConversation(conversation)
                      }
                      className={`block w-full border-b border-gray-100 p-4 text-right transition hover:bg-gray-50 ${
                        isSelected ? "bg-blue-50" : "bg-white"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="font-medium text-gray-800">
                          {conversationTitle}
                        </span>

                        <span className="text-xs text-gray-400">
                          {conversation.conversation_type === "group"
                            ? "گروهی"
                            : "خصوصی"}
                        </span>
                      </div>

                      <p className="truncate text-sm text-gray-500">
                        {conversation.last_message?.content ||
                          "هنوز پیامی ارسال نشده است."}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex min-h-[600px] flex-col md:col-span-2">
            {selectedConversation ? (
              <>
                <div className="border-b border-gray-200 p-4">
                  <h2 className="font-semibold text-gray-800">
                    {selectedConversation.title ||
                      selectedConversation.participants_names.join("، ") ||
                      `گفتگوی ${selectedConversation.id}`}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {selectedConversation.participants_names.join("، ")}
                  </p>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
                  {messages.length === 0 ? (
                    <p className="py-10 text-center text-sm text-gray-500">
                      هنوز پیامی در این گفتگو وجود ندارد.
                    </p>
                  ) : (
                    messages.map((message) => {
                      const isMine =
                        currentUserId !== null &&
                        message.sender === currentUserId;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isMine ? "justify-start" : "justify-end"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-xl px-4 py-3 shadow-sm ${
                              isMine
                                ? "bg-blue-600 text-white"
                                : "border border-gray-200 bg-white text-gray-800"
                            }`}
                          >
                            {!isMine && (
                              <p className="mb-1 text-xs font-semibold text-blue-700">
                                {message.sender_name}
                              </p>
                            )}

                            <p className="whitespace-pre-wrap break-words text-sm">
                              {message.content}
                            </p>

                            <p
                              className={`mt-2 text-left text-[10px] ${
                                isMine ? "text-blue-100" : "text-gray-400"
                              }`}
                            >
                              {formatDate(message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={sendMessage}
                  className="flex gap-2 border-t border-gray-200 bg-white p-4"
                >
                  <input
                    type="text"
                    value={messageText}
                    onChange={(event) =>
                      setMessageText(event.target.value)
                    }
                    placeholder="پیام خود را بنویسید..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    disabled={!messageText.trim() || sending}
                    className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? "در حال ارسال..." : "ارسال"}
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-center text-gray-500">
                برای مشاهده پیام‌ها، یک گفتگو را انتخاب کنید.
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
