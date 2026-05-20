import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { MessageCircle, BookOpen, Trophy, User, Send, Sparkles, Zap, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChat } from "@/hooks/use-simi";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, text: "হ্যালো! Beby Bot এ স্বাগতম 💜 আমার সাথে কথা বলো!", sender: "bot" },
  ]);
  const [input, setInput] = useState("");
  const chatMutation = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    const userMsg: Message = { id: Date.now(), text, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await chatMutation.mutateAsync(text);
      setMessages((prev) => [...prev, { id: Date.now() + 1, text: res.message, sender: "bot" }]);
    } catch {
      setMessages((prev) => [...prev, { id: Date.now() + 1, text: "একটু অপেক্ষা করো, bot ঘুমাচ্ছে 😴", sender: "bot" }]);
    }
  };

  const features = [
    { icon: MessageCircle, title: "Bangla-English Chat", desc: "বাংলা আর English মিক্স করে কথা বলো যেভাবে ইচ্ছা" },
    { icon: BookOpen, title: "Teach the Bot", desc: "Bot কে নতুন কিছু শেখাও — GC থেকেই সরাসরি" },
    { icon: Trophy, title: "Teacher Leaderboard", desc: "দেখো কে সবচেয়ে বেশি bot কে শিখিয়েছে" },
    { icon: Zap, title: "GoatBot Ready", desc: "Direct bby.js upload করে Facebook GC তে ব্যবহার করো" },
  ];

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative overflow-hidden py-24 px-4">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-primary/10 blur-[100px]" />
        </div>
        <div className="relative mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary font-medium mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            GoatBot Compatible · Replit Hosted
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-primary via-secondary to-accent bg-clip-text text-transparent leading-tight">
            Beby Bot
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-4 font-medium">
            তোমার Group Chat এর জন্য সেরা Bangla-English Simi Bot
          </p>
          <p className="text-muted-foreground mb-10 max-w-xl mx-auto">
            Facebook Messenger GC তে trigger words দিয়ে কথা বলো, teach করো, আর সব manage করো — এখানে বসেই।
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button size="lg" className="rounded-full gap-2 shadow-lg shadow-primary/30" asChild>
              <Link href="/chat">
                <MessageCircle className="h-5 w-5" />
                Chat করো
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full gap-2" asChild>
              <Link href="/teach">
                <BookOpen className="h-5 w-5" />
                Bot শেখাও
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Live Demo */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">এখনই চেষ্টা করো</h2>
            <p className="text-muted-foreground">Beby Bot এর সাথে কথা বলো — real-time এ</p>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-card shadow-xl overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/30">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold shadow-md">
                B
              </div>
              <div>
                <div className="font-semibold text-sm">Beby Bot</div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
                  Online
                </div>
              </div>
            </div>
            <div className="h-72 overflow-y-auto p-4 space-y-3 bg-muted/10" data-testid="chat-messages">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-card border border-border text-foreground rounded-bl-sm shadow-sm"
                    }`}
                    data-testid={`msg-${msg.sender}`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-sm">
                    <div className="flex gap-1 items-center h-4">
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0ms]" />
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce [animation-delay:150ms]" />
                      <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <div className="p-3 border-t border-border bg-card">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex gap-2"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="কিছু বলো... (try: হ্যালো, ভালো আছো?)"
                  className="flex-1 rounded-full border-primary/20"
                  data-testid="input-chat"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="rounded-full shrink-0 shadow-md shadow-primary/30"
                  disabled={chatMutation.isPending || !input.trim()}
                  data-testid="button-send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Features</h2>
            <p className="text-muted-foreground">Beby Bot কী কী করতে পারে</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200"
                data-testid={`feature-${i}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 mb-4">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trigger words */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold mb-3">GC Trigger Words</h2>
          <p className="text-muted-foreground mb-8">এই words দিয়ে শুরু করলেই bot respond করবে</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {["baby", "bby", "babu", "bbu", "jan", "janu", "bot", "জান", "জানু", "বেবি", "wifey", "hina", "hinata"].map((w) => (
              <span key={w} className="rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-mono text-primary font-medium">
                {w}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-2xl text-center rounded-3xl border border-primary/20 bg-primary/5 py-16 px-8">
          <Heart className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Creator কে জানো</h2>
          <p className="text-muted-foreground mb-6">Rakib Islam — Saidpur, Nilphamari এর এক passionate developer এই bot বানিয়েছে</p>
          <Button className="rounded-full gap-2" variant="outline" asChild>
            <Link href="/owner">
              <User className="h-4 w-4" />
              Portfolio দেখো
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
