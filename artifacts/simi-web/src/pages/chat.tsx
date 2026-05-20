import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Send, Bot, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChat } from "@/hooks/use-simi";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  time: string;
}

function now() {
  return new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      text: "হ্যালো! Beby Bot এ স্বাগতম 💜 আমার সাথে যা খুশি কথা বলো!",
      sender: "bot",
      time: now(),
    },
  ]);
  const [input, setInput] = useState("");
  const chatMutation = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || chatMutation.isPending) return;
    setInput("");

    const userMsg: Message = { id: Date.now(), text, sender: "user", time: now() };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await chatMutation.mutateAsync(text);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: res.message, sender: "bot", time: now() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: "Oops! একটু সমস্যা হলো 😢 আবার চেষ্টা করো", sender: "bot", time: now() },
      ]);
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickMsgs = ["হ্যালো 👋", "কেমন আছো?", "ভালোবাসি 💕", "কি করছো?", "আমি bored 😒"];

  return (
    <div className="flex flex-col h-[calc(100dvh-4rem-57px)]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg shadow-md">
          B
        </div>
        <div>
          <div className="font-bold">Beby Bot</div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
            সবসময় Online
          </div>
        </div>
        <div className="ml-auto">
          <Bot className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" data-testid="chat-messages-area">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} group`}
          >
            {msg.sender === "bot" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold mr-2 mt-1 shadow">
                B
              </div>
            )}
            <div className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-xs sm:max-w-sm md:max-w-md rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  msg.sender === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-card border border-border text-foreground rounded-bl-sm"
                }`}
                data-testid={`message-${msg.sender}`}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
              <span className="text-xs text-muted-foreground mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {chatMutation.isPending && (
          <div className="flex justify-start">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold mr-2 shadow">
              B
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1.5 items-center">
                <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
                <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:150ms]" />
                <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick messages */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-none">
        {quickMsgs.map((q) => (
          <button
            key={q}
            onClick={() => setInput(q)}
            className="shrink-0 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors"
            data-testid={`quick-${q}`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4">
        <div className="flex gap-2 items-center bg-card border border-border rounded-2xl px-3 py-2 shadow-sm focus-within:border-primary/50 transition-colors">
          <Smile className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="কিছু বলো..."
            className="flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 text-sm"
            data-testid="input-message"
          />
          <Button
            onClick={sendMessage}
            size="icon"
            className="h-8 w-8 rounded-xl shadow-md shadow-primary/20 shrink-0"
            disabled={chatMutation.isPending || !input.trim()}
            data-testid="button-send-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
