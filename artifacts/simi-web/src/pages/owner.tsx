import { MapPin, Briefcase, Heart, Code2, Gamepad2, Tv, ExternalLink, Star, Github, MessageCircle } from "lucide-react";
import { SiFacebook } from "react-icons/si";
import { Button } from "@/components/ui/button";

const skills = [
  { name: "JavaScript", level: 88 },
  { name: "Node.js", level: 82 },
  { name: "Bot Development", level: 90 },
  { name: "GoatBot Scripting", level: 95 },
  { name: "Express.js", level: 78 },
  { name: "PostgreSQL", level: 70 },
  { name: "Bangla-English NLP", level: 85 },
  { name: "TypeScript", level: 65 },
];

const stats = [
  { label: "Bot Commands", value: "10+", icon: Code2 },
  { label: "Trigger Words", value: "13", icon: MessageCircle },
  { label: "Built-in Replies", value: "50+", icon: Heart },
  { label: "Hobbies", value: "∞", icon: Star },
];

export default function Owner() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-12">

      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/10" />
        <div className="relative p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Avatar */}
            <div className="shrink-0">
              <div className="relative">
                <div className="h-28 w-28 md:h-36 md:w-36 rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-5xl md:text-6xl font-bold text-white shadow-2xl shadow-primary/30">
                  R
                </div>
                <div className="absolute -bottom-2 -right-2 rounded-xl bg-card border border-border px-2 py-1 text-xs font-medium shadow-md">
                  🇧🇩 BD
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold mb-1">Rakib Islam</h1>
              <p className="text-primary font-medium text-lg mb-4">Bot Developer · Anime Fan · Student</p>

              <div className="flex flex-wrap gap-3 justify-center md:justify-start text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  Saidpur, Nilphamari, Bangladesh
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Student (class: 🤫 secret)
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-secondary" />
                  Age: mystery 😄
                </span>
              </div>

              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Button
                  className="rounded-full gap-2 bg-[#1877F2] hover:bg-[#1565d8] text-white shadow-lg shadow-blue-500/30"
                  asChild
                >
                  <a
                    href="https://www.facebook.com/profile.php?id=61582040799720"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="link-facebook"
                  >
                    <SiFacebook className="h-4 w-4" />
                    Facebook
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                </Button>
                <Button variant="outline" className="rounded-full gap-2" asChild>
                  <a
                    href="https://www.facebook.com/profile.php?id=61582040799720"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="link-message"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message করো
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-4">About Me</h2>
        <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed space-y-3">
          <p>
            আমি Rakib Islam — বাংলাদেশের উত্তরে Saidpur, Nilphamari থেকে। দিনে student, রাতে developer। 
            Coding শুরু করেছিলাম curiosity থেকে, এখন সেটা passion এ পরিণত হয়েছে।
          </p>
          <p>
            Beby Bot আমার সবচেয়ে প্রিয় project — আমার বন্ধুদের Facebook GC তে তৈরি করেছিলাম, 
            যেন সবাই মিলে মজা করতে পারি। Bot টাকে নিজেদের মতো করে শেখানো, নতুন replies যোগ করা — 
            এটাই তো আসল মজা!
          </p>
          <p>
            Anime আর gaming আমার দুইটা passion। Naruto থেকে Attack on Titan, আর free time পেলে 
            gaming। Code এর মাঝে মাঝে Anime বা game না থাকলে motivation আসে না 😄
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-card p-5 text-center shadow-sm hover:border-primary/30 hover:shadow-md transition-all"
            data-testid={`stat-${i}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 mx-auto mb-3">
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="text-2xl font-bold text-primary">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Hobbies */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-6">Hobbies & Interests</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-primary/5 border border-primary/20 p-5 text-center">
            <Tv className="h-8 w-8 text-primary mx-auto mb-3" />
            <h3 className="font-bold mb-1">Anime</h3>
            <p className="text-xs text-muted-foreground">Naruto, AOT, One Piece — সব দেখি। Anime ছাড়া জীবন অচল।</p>
          </div>
          <div className="rounded-xl bg-secondary/5 border border-secondary/20 p-5 text-center">
            <Gamepad2 className="h-8 w-8 text-secondary mx-auto mb-3" />
            <h3 className="font-bold mb-1">Gaming</h3>
            <p className="text-xs text-muted-foreground">Mobile gaming থেকে PC — যেকোনো game এ আড্ডা দিতে রাজি।</p>
          </div>
          <div className="rounded-xl bg-accent/5 border border-accent/20 p-5 text-center">
            <Code2 className="h-8 w-8 text-accent mx-auto mb-3" />
            <h3 className="font-bold mb-1">Coding</h3>
            <p className="text-xs text-muted-foreground">Bot বানানো, API লেখা, নতুন কিছু শেখা — এটাই আসল hobby।</p>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-6">Skills</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {skills.map((skill, i) => (
            <div key={i} className="space-y-1.5" data-testid={`skill-${i}`}>
              <div className="flex justify-between text-sm">
                <span className="font-medium">{skill.name}</span>
                <span className="text-muted-foreground">{skill.level}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                  style={{ width: `${skill.level}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Project */}
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-secondary/5 p-6 md:p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Featured Project</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Beby Bot</h2>
            <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
              A Bangla-English mixed SimSimi-style chatbot for Facebook Messenger group chats. 
              Built with Node.js, Express, PostgreSQL, and GoatBot. 
              Friends can teach the bot directly from the group chat — making it smarter every day.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {["Node.js", "Express", "PostgreSQL", "GoatBot", "Replit"].map((tag) => (
                <span key={tag} className="rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-medium text-primary">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="shrink-0">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-primary/30">
              B
            </div>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm text-center">
        <h2 className="text-xl font-bold mb-2">Contact করো</h2>
        <p className="text-muted-foreground text-sm mb-6">
          Facebook এ message করো — সাধারণত দ্রুত reply করি 😊
        </p>
        <Button
          className="rounded-full gap-2 bg-[#1877F2] hover:bg-[#1565d8] text-white shadow-lg shadow-blue-500/30 px-6"
          size="lg"
          asChild
        >
          <a
            href="https://www.facebook.com/profile.php?id=61582040799720"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-contact-facebook"
          >
            <SiFacebook className="h-5 w-5" />
            Facebook এ যোগাযোগ করো
            <ExternalLink className="h-4 w-4 opacity-70" />
          </a>
        </Button>
        <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
          UID: 61582040799720 ·
          <a
            href="https://www.facebook.com/profile.php?id=61582040799720"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            facebook.com/profile.php?id=61582040799720
          </a>
        </p>
      </div>
    </div>
  );
}
