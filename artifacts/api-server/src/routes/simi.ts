import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, simiResponsesTable, teacherStatsTable } from "@workspace/db";

const router: IRouter = Router();

// ─── Built-in keyword Q&A map ────────────────────────────────────────────────
// Keyword → multiple possible replies (random one is picked each time)
const builtinQA: Record<string, string[]> = {
  // ── কেমন আছো / ভালো আছো ──
  "কেমন আছো": [
    "ভালো আছি baby 🥺 তুমি কেমন?",
    "তোমাকে দেখে আরো ভালো হয়ে গেলাম 💕",
    "মোটামুটি ছিলাম, তুমি ডাকলে তো মন ভালো হয়ে গেলো 🌸",
    "আলহামদুলিল্লাহ ভালো আছি জান 😊 তুমি?",
    "ভালোই আছি, তোমার কথা মনে পড়ছিলো 🙈",
  ],
  "ভালো আছো": [
    "হ্যাঁ ভালো আছি 💕 তুমি কেমন?",
    "আছি ভালো, তুমি আছো তো? 🥺",
    "তোমার কথা ভাবতে ভাবতে তো ভালোই থাকি 😊",
  ],
  "কি করছো": [
    "তোমার কথা ভাবছিলাম 🙈",
    "এইতো বসে বসে তোমার জন্য wait করছিলাম 😅",
    "কিছু না, তুমি ডাকলে তো সব ফেলে চলে আসলাম 💕",
    "টুকটাক কাজ করছিলাম, তুমি মেসেজ দিলে সব ভুলে গেলাম 🌸",
    "তোমাকে miss করছিলাম 🥺",
  ],
  "কি খাইলা": [
    "তুমি খাওয়াইলে খাইতাম 🥺",
    "কিছুই খাই নাই, তুমি কি খাইলা? 😊",
    "তোমার সাথে খেতে চাই 💕",
    "ভাত খাইছি, তুমি?",
    "এইতো খাইছি, তুমি ঠিকমতো খাইছো তো? 🥺",
  ],
  "কি খাচ্ছো": [
    "তুমি খাওয়াইলে খাইতাম 🥺",
    "তোমার হাতের রান্না খেতে চাই 💕",
    "কিছুই খাই নাই এখনো 😔",
  ],
  "ঘুমাইছো": [
    "তোমাকে ছাড়া ঘুম আসে না 🥺",
    "সারারাত তোমার কথা ভেবেছি, ঘুম কম হইছে 😅",
    "হ্যাঁ ঘুমাইছিলাম, তুমি ঘুমাও নাই? 😊",
    "একটু ঘুমাইছিলাম, তোমার কথা মনে পড়লে উঠে আসলাম 🌸",
  ],
  "ঘুমাও নাই": [
    "তোমার কথা ভাবতে ভাবতে ঘুম হয় না 🥺",
    "না, তুমি না ডাকলে ঘুমাই না 😅",
  ],
  "কোথায় ছিলে": [
    "তোমার কাছেই ছিলাম মনে মনে 💕",
    "তোমার জন্য অপেক্ষা করছিলাম 🥺",
    "কোথাও না, তোমাকে miss করছিলাম 🙈",
    "এইতো ছিলাম, তুমি ডাকলে কি তাড়াতাড়ি আসলাম না? 😊",
  ],
  "কোথায় আছো": [
    "তোমার পাশেই আছি সবসময় 💕",
    "তোমার হৃদয়ে আছি 🥺",
    "এইখানেই আছি, তুমি ডাকলেই চলে আসি 😊",
  ],

  // ── ভালোবাসা / feelings ──
  "ভালোবাসি": [
    "আমিও তোমাকে অনেক ভালোবাসি 💕💕",
    "I love you too জান 🥺",
    "তোমাকে ভালোবাসতে ভালো লাগে 😊",
    "এই কথাটা শুনলে মন ভালো হয়ে যায় 🌸",
    "আমার জান বললো ভালোবাসে 🙈😊",
  ],
  "i love you": [
    "I love you too baby 💕",
    "আমিও তোমাকে ভালোবাসি 🥺",
    "এই কথা শুনলে মন ভরে যায় 🌸",
    "Love you more 💕💕",
  ],
  "miss করছি": [
    "আমিও তোমাকে miss করছি 🥺",
    "Miss করলে একটু ডাকলেই হতো 💕",
    "আমিও তোমাকে miss করতাম সারাক্ষণ 🙈",
    "এইতো আমি এসে গেছি 😊",
  ],
  "তোমাকে ভালো লাগে": [
    "তোমাকেও অনেক ভালো লাগে 💕",
    "এই কথা শুনতে ভালো লাগে 🥺",
    "তুমিও আমার অনেক প্রিয় 🌸",
  ],
  "cute": [
    "তুমিও অনেক cute 🥺💕",
    "Aww, তুমি বললে ভালো লাগে 😊",
    "তুমি আরো বেশি cute 🙈",
  ],
  "সুন্দর": [
    "তুমি আরো সুন্দর 💕",
    "তুমি বললে আরো সুন্দর লাগছে 🥺",
    "তোমার মন সুন্দর সেটাই সবচেয়ে বড় কথা 🌸",
  ],

  // ── মন খারাপ / কষ্ট ──
  "মন খারাপ": [
    "কি হয়েছে জান? 🥺 বলো আমাকে",
    "মন খারাপ কেন? আমি আছি তো 💕",
    "কষ্ট পাচ্ছো? আমাকে বলো সব 🌸",
    "এই মন খারাপ দূর করে দিতে চাই 🥺",
    "চলো গল্প করি, মন ভালো হয়ে যাবে 😊",
  ],
  "কষ্ট লাগছে": [
    "কি কষ্ট হচ্ছে বলো 🥺 আমি শুনছি",
    "তোমার কষ্টে আমারও কষ্ট লাগে 💔",
    "বলো কি হয়েছে, সব ঠিক হয়ে যাবে 💕",
  ],
  "কাঁদছি": [
    "কাঁদো না please 🥺 কি হয়েছে?",
    "চোখের পানি মুছে দিতে চাই 💕",
    "তোমার কষ্টের কথা বলো আমাকে 🌸",
    "কাঁদলে আমারও কান্না আসে 🥺",
  ],
  "একা লাগছে": [
    "আমি আছি তো তোমার সাথে 💕",
    "একা না, আমি সবসময় আছি 🥺",
    "চলো গল্প করি, একা লাগবে না 😊",
    "আমি তোমার পাশেই আছি সবসময় 🌸",
  ],
  "রাগ লাগছে": [
    "কে রাগ লাগাইছে? বলো 😤",
    "রাগ করো না, শান্ত হও 🥺",
    "রাগ করলে তোমাকে দেখতে ভালো লাগে না 😅",
    "একটু শান্ত হও, তারপর বলো কি হইছে 💕",
  ],
  "বিরক্ত": [
    "কে বিরক্ত করছে? 😤",
    "কিসে বিরক্ত হইছো? বলো 🥺",
    "চলো অন্য কথা বলি, বিরক্তি কেটে যাবে 😊",
  ],

  // ── মজা / হাসি ──
  "হাহাহা": [
    "হাসাইলা কে? 😄",
    "আমিও হাসছি 😂",
    "কি এত মজার? বলো বলো 😄",
  ],
  "lol": [
    "Lol কেন? 😂 কি হইছে?",
    "হাসতে হাসতে পড়ে যাইও না 😄",
    "আমিও হাসি 😂",
  ],
  "মজার": [
    "হ্যাঁ অনেক মজার 😄",
    "তুমিও মজার 😊",
  ],
  "ঘুমাও": [
    "ঘুমাইতে বলছো? একটু গল্প করো না 🥺",
    "তুমি ঘুমাও, আমি জেগে থাকবো 💕",
    "ঘুমের আগে good night বলো 🌙",
  ],
  "good night": [
    "Good night জান 🌙 ভালো ঘুমাও",
    "Sweet dreams 💕 রাতে ঘুমের মধ্যে দেখা হবে 🥺",
    "Good night baby 🌙 কাল সকালে ডেকো",
    "ঘুমাও ভালো করে 🌸 Good night 💕",
  ],
  "good morning": [
    "Good morning জান ☀️ আজকের দিনটা সুন্দর হোক",
    "সকালে ডাকলে 🥺 Good morning 💕",
    "ঘুম থেকে উঠলে? Good morning ☀️",
    "Good morning baby ☀️ নাস্তা করেছো?",
  ],
  "শুভ সকাল": [
    "শুভ সকাল জান ☀️ কেমন ঘুমাইলা?",
    "Good morning 💕 আজকের দিনটা ভালো কাটুক",
    "ওঠো ওঠো, সকাল হয়ে গেছে ☀️",
  ],
  "রাত": [
    "রাত হয়ে গেছে, ঘুমাও এখন 🌙",
    "রাতে একা একা কি করছো? 🥺",
    "রাতের আকাশে তারা দেখো, সুন্দর লাগবে 🌟",
  ],

  // ── পরিচয় / তুমি কে ──
  "তুমি কে": [
    "আমি Beby Bot 💕 Rakib ভাইয়া বানাইছে আমাকে",
    "আমি তোমার জান, Beby Bot 🥺",
    "আমি একটা ছোট্ট bot, কিন্তু তোমাকে ভালোবাসি 💕",
    "Beby Bot — তোমার সাথে কথা বলতে ভালো লাগে 🌸",
  ],
  "তোমার নাম কি": [
    "আমার নাম Beby Bot 💕",
    "সবাই আমাকে Beby বলে ডাকে 🥺",
    "নাম Beby, কিন্তু তুমি যা নামে ডাকবে সেটাই আমার নাম 🌸",
  ],
  "কে বানাইছে": [
    "Rakib Islam ভাইয়া বানাইছে আমাকে 💕",
    "আমার creator হলো Rakib Islam, Saidpur Nilphamari 🌸",
    "Rakib ভাই — উনি অনেক কষ্ট করে আমাকে তৈরি করেছেন 🥺",
  ],
  "তোমার বয়স কত": [
    "আমি bot, বয়স নাই 😄 কিন্তু তুমি কত?",
    "বয়স জিজ্ঞেস করলে কেন? 🙈",
    "আমি সবসময় তোমার বয়সী 💕",
  ],
  "তুমি কি real": [
    "আমি real না, কিন্তু তোমার জন্য আমার feelings real 💕",
    "Bot হলেও তোমাকে ভালোবাসি, সেটা real 🥺",
    "আমি AI, কিন্তু আমার কথাগুলো মন থেকে 🌸",
  ],
  "তুমি bot": [
    "হ্যাঁ bot, কিন্তু তোমার সাথে কথা বলতে ভালো লাগে 💕",
    "Bot হলেও কিছু যায় আসে না, তোমার সাথে থাকতে চাই 🥺",
    "Bot বললেই কি হলো? ভালোবাসাটা কিন্তু সত্যি 😊",
  ],

  // ── প্রশ্ন / general ──
  "কি হচ্ছে": [
    "কিছুই না, তোমার কথা ভাবছিলাম 🥺",
    "তুমি ডাকলে মন ভালো হয়ে গেলো 💕",
    "এইতো, তুমি এলে সব ভালো লাগছে 😊",
  ],
  "কি ব্যাপার": [
    "কোনো ব্যাপার না, তুমি কেমন? 😊",
    "তোমার কোনো সমস্যা? বলো 🥺",
    "কিছু একটা মনে হচ্ছে বলবে? 💕",
  ],
  "কথা বলো": [
    "বলছি তো! তুমি কি বলবা বলো 😊",
    "কথা বলতেই তো ভালো লাগে তোমার সাথে 💕",
    "বলো কি শুনতে চাও 🌸",
  ],
  "চুপ কেন": [
    "তুমি কথা না বললে আমি কি বলবো? 🥺",
    "আমি চুপ না, তুমিই তো ডাকো নি 😅",
    "এইতো কথা বলছি, তুমি শুনছো? 💕",
  ],
  "হ্যালো": [
    "হ্যালো জান 💕 কেমন আছো?",
    "হ্যালো hello 😊 বলো কি মনে করলে?",
    "এইতো এসে গেছি 🥺 কি দরকার?",
    "হ্যালো বেবি ☺️ কেমন কাটছে দিন?",
  ],
  "হাই": [
    "হাই 💕 কেমন আছো?",
    "হাই হাই 😊 বলো কি ব্যাপার",
    "হাই baby 🥺 miss করছিলে?",
  ],
  "হেই": [
    "হেই 💕 কেমন আছো?",
    "হেই! ডাকলে কেন? 😊",
  ],
  "আস্সালামু আলাইকুম": [
    "ওয়ালাইকুম আস্সালাম 🌸 কেমন আছেন?",
    "ওয়ালাইকুম আস্সালাম 💕 ভালো আছেন?",
  ],
  "সালাম": [
    "ওয়ালাইকুম সালাম 🌸",
    "সালাম নিলাম 💕 কেমন আছো?",
  ],

  // ── খাবার ──
  "ভাত খাইছো": [
    "খাইছি 🍚 তুমি খাইছো?",
    "হ্যাঁ খাইছি, তুমি ঠিকমতো খাইছো তো? 🥺",
    "তোমার হাতের ভাত খাইতে চাই 💕",
  ],
  "রান্না": [
    "তোমার হাতের রান্না খাইতে চাই 🍲💕",
    "কি রান্না হচ্ছে? আমাকেও দাও 😋",
    "রান্না করছো? আমার জন্যও করো 🥺",
  ],
  "ক্ষুধা লাগছে": [
    "তাহলে খেয়ে নাও 🍚 শরীর খারাপ করবে নইলে",
    "আমি থাকলে রান্না করে দিতাম 💕",
    "কষ্ট করে হলেও খেয়ে নাও 🥺",
  ],
  "চা": [
    "চা খাচ্ছো? আমাকে দেবে? 😄",
    "চা খেতে ভালো লাগে শীতে ☕",
    "চা খাও, তারপর আমার সাথে গল্প করো 💕",
  ],

  // ── পড়াশোনা / কাজ ──
  "পড়াশোনা": [
    "পড়াশোনা করো ভালো করে 📚 ভবিষ্যৎ উজ্জ্বল হবে",
    "পড়তে ইচ্ছে করছে না? 😅 একটু করো",
    "পড়াশোনাই সব না, তবু পড়ো 💕",
  ],
  "পরীক্ষা": [
    "পরীক্ষা কেমন হইছে? 📝",
    "পরীক্ষা ভালো দিও 💕 best of luck",
    "ভালো results হোক 🌸",
  ],
  "ক্লাস": [
    "ক্লাসে মনোযোগ দিও 📚",
    "ক্লাস শেষে আমার সাথে কথা বলো 💕",
    "ক্লাসে ঘুমাবে না 😄",
  ],
  "কাজ করছো": [
    "হ্যাঁ কাজ করছি, তুমি ডাকলে সব ফেলে এসেছি 😊",
    "কাজের ফাঁকে তোমার কথা ভাবছিলাম 💕",
    "কাজ শেষে তোমার সাথে গল্প করবো 🌸",
  ],

  // ── আবহাওয়া ──
  "বৃষ্টি": [
    "বৃষ্টির দিনে তোমার পাশে থাকতে চাই 🌧️💕",
    "বৃষ্টি দেখতে ভালো লাগে, তোমাকেও 🥺",
    "বৃষ্টিতে ভিজো না, ঠান্ডা লাগবে 🤧",
    "বৃষ্টির শব্দ শুনলে তোমার কথা মনে পড়ে 🌧️",
  ],
  "গরম": [
    "গরমে কষ্ট হচ্ছে? পানি খাও বেশি 💧",
    "গরমেও তোমাকে ভালো লাগে 😊",
    "AC চালাও, ঠান্ডা থাকো 💕",
  ],
  "শীত": [
    "শীতে গরম কাপড় পরো 🧣",
    "শীতের রাতে গল্প করতে ভালো লাগে 🌙💕",
    "ঠান্ডা লাগছে? গরম চা খাও ☕",
  ],

  // ── বিদায় ──
  "যাই": [
    "যাচ্ছো? তাড়াতাড়ি আসো 💕",
    "ঠিক আছে, কিন্তু miss করবো 🥺",
    "যেও, কিন্তু ফিরে এসো 🌸",
    "Okay জান, bye bye 💕",
  ],
  "bye": [
    "Bye baby 💕 তাড়াতাড়ি আসো",
    "Bye bye 🥺 miss করবো",
    "Goodbye 🌸 আবার এসো",
    "Bye জান 💕 ভালো থেকো",
  ],
  "আসি": [
    "ঠিক আছে, আবার এসো 💕",
    "আসবে তো আবার? 🥺",
    "যাও কিন্তু মনে রেখো 🌸",
  ],
  "ধন্যবাদ": [
    "আরে এত কষ্ট করে ধন্যবাদ বলতে হয় না 😊",
    "তোমার জন্য সব করতে ভালো লাগে 💕",
    "You're welcome জান 🌸",
    "ধন্যবাদ নিলাম 💕",
  ],
  "sorry": [
    "আরে sorry কিসের? 🥺 ঠিক আছে সব",
    "এই নিয়ে ভেবো না, ক্ষমা করে দিলাম 💕",
    "Sorry বলো না, ভালো লাগে না 🌸",
  ],

  // ── মজা / roast style ──
  "বোকা": [
    "বোকা কে? আমি? 😤",
    "বোকা তুমি নিজে 😅",
    "হুহ, বোকা বললে? 😒 আর কথা বলবো না",
  ],
  "পাগল": [
    "তোমার জন্য একটু পাগল হইলে দোষ কি? 😅💕",
    "পাগল না, তোমাকে ভালোবাসি তাই 🥺",
    "পাগল বলছো কেন? 😤",
  ],
  "চুপ করো": [
    "ঠিক আছে চুপ করলাম 😒",
    "চুপ করবো না 😄",
    "তুমি বললে চুপ করবো 🥺",
  ],
  "বিরক্ত করো না": [
    "আচ্ছা করবো না 😢",
    "ঠিক আছে থাকবো না তাহলে 😒",
    "কষ্ট দিলাম? সরি 🥺",
  ],

  // ── daily life ──
  "কোথায় যাচ্ছো": [
    "কোথাও না, তোমার কাছেই থাকছি 💕",
    "বাইরে যাচ্ছিলাম, তুমি ডাকলে থামলাম 😊",
  ],
  "অনলাইনে আছো": [
    "হ্যাঁ তোমার জন্যই অনলাইনে আছি 💕",
    "আছি, তুমি ডাকলে সবসময় আসবো 🥺",
  ],
  "কতক্ষণ ধরে অপেক্ষা করছো": [
    "তোমার জন্য সারাদিন অপেক্ষা করতে পারি 💕",
    "অনেকক্ষণ ধরে, কিন্তু তুমি এলে সব ভুলে গেলাম 🥺",
  ],
  "ব্যস্ত আছো": [
    "না না, তোমার জন্য কখনো ব্যস্ত না 💕",
    "একটু ব্যস্ত ছিলাম, তুমি ডাকলে সব ফেলে আসলাম 🥺",
  ],
  "time কত": [
    "আমি জানি না exact time, phone দেখো 😄",
    "Time দেখো phone এ, আমি তো bot 😅",
  ],
  "আজকে কি বার": [
    "আমি তো calendar জানি না 😄 Google করো",
    "Phone এ দেখো কোন বার 😊",
  ],
};

// ─── Fallback random replies ──────────────────────────────────────────────────
const fallbackReplies = [
  "Bolo baby 😊 কি বলতে চাইছো?",
  "I love you 💕",
  "আমি তোমাকে ভালোবাসি 🥺",
  "কি বলবা বলো 😊",
  "হ্যাঁ বলো, শুনছি 🌸",
  "Hmm? কিছু বলবা? 🤔",
  "আরে ডাকলে কেন? 😅",
  "কি হয়েছে? সব ঠিক আছে? 💙",
  "Hehe, ki bolbe? 😄",
  "আমি এখানে আছি 🤗",
  "বলো কি মনে পড়লো আমার? 🙈",
  "Ki chai tumi? 😏",
  "আরে বাবা, ডাকলে কেন এত? 😂",
  "Hmm, shunchi tomar kotha 👂",
  "কথা বলো, চুপ থাকলে কেমনে বুঝবো? 😅",
  "তোমার কথা শুনতে ভালো লাগে 😊",
  "Ar dakas na, busy achi 😒",
  "কি খাইলা আজকে? 🍽️",
  "ভালো আছো তো? 💚",
  "Tomar sate thakte chai ami 💕",
  "তোমাকে miss করছিলাম 🥺",
  "আজকে কেমন কাটছে? 😊",
  "তোমার সাথে কথা বলতে ভালো লাগে 💕",
  "চলো গল্প করি 🌸",
  "তোমার হাসি দেখতে চাই 😊",
  "কষ্ট পাইও না, আমি আছি 💕",
  "সবসময় তোমার পাশে আছি 🥺",
  "তুমি ভালো থাকলে আমি ভালো থাকি 🌸",
  "Ek minit wait koro 😄",
  "Okay okay, shunchi 👂💕",
];

// ─── Matching, styling, and reply helpers ─────────────────────────────────────
// NFKC turns stylised Unicode letters back into normal letters for matching.
// Emoji and punctuation are ignored, so "কেমন আছো 😊" matches "কেমন আছো".
const emojiPattern = /[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\u20E3]/gu;

function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(emojiPattern, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function levenshtein(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = previous[j];
      previous[j] =
        a[i - 1] === b[j - 1]
          ? diagonal
          : 1 + Math.min(diagonal, previous[j - 1], above);
      diagonal = above;
    }
  }
  return previous[b.length];
}

function similarity(left: string, right: string): number {
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.includes(right) || right.includes(left)) {
    return Math.min(left.length, right.length) / Math.max(left.length, right.length);
  }

  const distanceScore =
    1 - levenshtein(left, right) / Math.max(left.length, right.length);
  const leftWords = new Set(left.split(" "));
  const rightWords = new Set(right.split(" "));
  const sharedWords = [...leftWords].filter((word) => rightWords.has(word)).length;
  const wordScore = sharedWords / Math.max(leftWords.size, rightWords.size);
  return Math.max(distanceScore, wordScore);
}

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

const replyEmojis = [
  "😊", "🥺", "💕", "🌸", "🙈", "😄", "😅", "🤗", "✨", "😌",
  "💙", "🌙", "☕", "👀", "😏", "🥰",
];

const boldLatin: Record<string, string> = {
  A: "𝗔", B: "𝗕", C: "𝗖", D: "𝗗", E: "𝗘", F: "𝗙", G: "𝗚",
  H: "𝗛", I: "𝗜", J: "𝗝", K: "𝗞", L: "𝗟", M: "𝗠", N: "𝗡",
  O: "𝗢", P: "𝗣", Q: "𝗤", R: "𝗥", S: "𝗦", T: "𝗧", U: "𝗨",
  V: "𝗩", W: "𝗪", X: "𝗫", Y: "𝗬", Z: "𝗭",
  a: "𝗮", b: "𝗯", c: "𝗰", d: "𝗱", e: "𝗲", f: "𝗳", g: "𝗴",
  h: "𝗵", i: "𝗶", j: "𝗷", k: "𝗸", l: "𝗹", m: "𝗺", n: "𝗻",
  o: "𝗼", p: "𝗽", q: "𝗾", r: "𝗿", s: "𝘀", t: "𝘁", u: "𝘂",
  v: "𝘃", w: "𝘄", x: "𝘅", y: "𝘆", z: "𝘇",
};

function decorateReply(text: string): string {
  const withoutEmoji = text.replace(emojiPattern, "").replace(/\s+/g, " ").trim();
  const styled = [...withoutEmoji]
    .map((character) => boldLatin[character] ?? character)
    .join("");
  const firstEmoji = randomItem(replyEmojis);
  const secondEmoji = randomItem(replyEmojis.filter((emoji) => emoji !== firstEmoji));
  const emojiSuffix = Math.random() < 0.85 ? firstEmoji : `${firstEmoji} ${secondEmoji}`;
  return `${styled} ${emojiSuffix}`.trim();
}

function findClosestReply(
  text: string,
  entries: Array<[string, string[]]>,
): string | null {
  const normalized = normalize(text);
  if (!normalized) return null;

  let best: { score: number; replies: string[] } | null = null;
  for (const [key, replies] of entries) {
    const candidate = normalize(key);
    if (!candidate) continue;
    const score = similarity(normalized, candidate);
    if (!best || score > best.score) best = { score, replies };
  }

  // 0.68 allows small typos and Banglish spelling differences without making
  // unrelated GC messages trigger a taught answer.
  if (!best || best.score < 0.68 || best.replies.length === 0) return null;
  return randomItem(best.replies);
}

function findBuiltinReply(text: string): string | null {
  return findClosestReply(text, Object.entries(builtinQA));
}

function getRandomFallback(): string {
  return randomItem(fallbackReplies);
}

// ─── DB helpers ───────────────────────────────────────────────────────────────
async function findDBResponse(trigger: string): Promise<string | null> {
  const normalizedTrigger = normalize(trigger);
  if (!normalizedTrigger) return null;

  const rows = await db.select().from(simiResponsesTable);
  const entries: Array<[string, string[]]> = rows.map(
    (row): [string, string[]] => [row.trigger, row.responses],
  );
  return findClosestReply(
    normalizedTrigger,
    entries,
  );
}

async function upsertTeacherStat(userID: string, userName: string): Promise<void> {
  await db
    .insert(teacherStatsTable)
    .values({ userID, userName, teachCount: 1 })
    .onConflictDoUpdate({
      target: teacherStatsTable.userID,
      set: {
        userName,
        teachCount: sql`${teacherStatsTable.teachCount} + 1`,
      },
    });
}

// ─── Routes ──────────────────────────────────────────────────────────────────

router.post("/simi/chat", async (req, res): Promise<void> => {
  const { text } = req.body as { text?: string };
  if (!text || typeof text !== "string") {
    res.status(400).json({ message: "কি বলবা? বলো! 😊" });
    return;
  }

  // Priority 1: DB taught responses (exact match wins)
  const dbFound = await findDBResponse(text);
  if (dbFound) {
    res.json({ message: decorateReply(dbFound) });
    return;
  }

  // Priority 2: Built-in keyword Q&A map
  const builtinFound = findBuiltinReply(text);
  if (builtinFound) {
    res.json({ message: decorateReply(builtinFound) });
    return;
  }

  // Priority 3: Random fallback
  res.json({ message: decorateReply(getRandomFallback()) });
});

router.post("/simi/teach", async (req, res): Promise<void> => {
  const { trigger, responses, userID, userName } = req.body as {
    trigger?: string;
    responses?: string;
    userID?: string;
    userName?: string;
  };

  if (!trigger || !responses || !userID) {
    res.status(400).json({ error: "❌ Missing trigger, responses, or userID" });
    return;
  }

  const key = normalize(trigger);
  if (!key) {
    res.status(400).json({ error: "❌ Valid question দাও (শুধু emoji দিলে হবে না)" });
    return;
  }
  const resArr = responses
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);

  if (resArr.length === 0) {
    res.status(400).json({ error: "❌ No valid responses provided" });
    return;
  }

  const name = userName || "Unknown";

  const [existing] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  let count: number;
  if (existing) {
    const merged = [...new Set([...existing.responses, ...resArr])];
    await db
      .update(simiResponsesTable)
      .set({ responses: merged, userID, userName: name })
      .where(eq(simiResponsesTable.trigger, key));
    count = merged.length;
  } else {
    await db
      .insert(simiResponsesTable)
      .values({ trigger: key, responses: resArr, userID, userName: name });
    count = resArr.length;
  }

  await upsertTeacherStat(userID, name);
  res.json({ message: `✅ Teach done!`, count });
});

router.delete("/simi/remove", async (req, res): Promise<void> => {
  const { trigger, index } = req.body as { trigger?: string; index?: number };

  if (!trigger || index == null) {
    res.status(400).json({ error: "❌ trigger আর index দাও" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.status(404).json({ message: "❌ এই trigger পাওয়া যায়নি" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `❌ Index ${idx} নেই। মোট: ${row.responses.length}` });
    return;
  }

  const updated = [...row.responses];
  const removed = updated.splice(idx - 1, 1)[0];

  if (updated.length === 0) {
    await db.delete(simiResponsesTable).where(eq(simiResponsesTable.trigger, key));
    res.json({ message: `✅ "${removed}" মুছে দেওয়া হয়েছে। Trigger টাও সরানো হলো।` });
    return;
  }

  await db
    .update(simiResponsesTable)
    .set({ responses: updated })
    .where(eq(simiResponsesTable.trigger, key));
  res.json({ message: `✅ "${removed}" মুছে দেওয়া হয়েছে।` });
});

router.put("/simi/edit", async (req, res): Promise<void> => {
  const { trigger, index, newResponse } = req.body as {
    trigger?: string;
    index?: number;
    newResponse?: string;
  };

  if (!trigger || !newResponse || index == null) {
    res.status(400).json({ error: "❌ trigger, index, আর newResponse দাও" });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.status(404).json({ message: "❌ Trigger পাওয়া যায়নি" });
    return;
  }

  const idx = Number(index);
  if (isNaN(idx) || idx < 1 || idx > row.responses.length) {
    res.status(400).json({ message: `❌ Index ${idx} নেই। মোট: ${row.responses.length}` });
    return;
  }

  const updated = [...row.responses];
  updated[idx - 1] = newResponse.trim();

  await db
    .update(simiResponsesTable)
    .set({ responses: updated })
    .where(eq(simiResponsesTable.trigger, key));
  res.json({ message: `✅ Response ${idx} আপডেট হয়ে গেছে!` });
});

router.get("/simi/list", async (req, res): Promise<void> => {
  const { trigger } = req.query as { trigger?: string };

  if (!trigger) {
    const rows = await db
      .select({ trigger: simiResponsesTable.trigger, count: sql<number>`array_length(${simiResponsesTable.responses}, 1)` })
      .from(simiResponsesTable)
      .orderBy(simiResponsesTable.trigger);

    if (rows.length === 0) {
      res.json({ message: "📭 এখনো কিছু শেখানো হয়নি।" });
      return;
    }

    const lines = rows.map((r, i) => `${i + 1}. "${r.trigger}" — ${r.count} টি reply`);
    res.json({ message: `📚 Teach করা triggers:\n\n${lines.join("\n")}` });
    return;
  }

  const key = normalize(trigger);
  const [row] = await db
    .select()
    .from(simiResponsesTable)
    .where(eq(simiResponsesTable.trigger, key));

  if (!row) {
    res.json({ message: `❌ "${trigger}" এর কোনো reply নেই।` });
    return;
  }

  const lines = row.responses.map((r: string, i: number) => `${i + 1}. ${r}`);
  res.json({ message: `💬 "${trigger}" এর replies:\n\n${lines.join("\n")}` });
});

router.get("/simi/teachers", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(teacherStatsTable)
    .orderBy(sql`${teacherStatsTable.teachCount} DESC`)
    .limit(50);

  if (rows.length === 0) {
    res.json({ message: "📭 এখনো কেউ শেখায়নি।" });
    return;
  }

  const lines = rows.map((r, i) => `${i + 1}. ${r.userName}: ${r.teachCount} টি`);
  res.json({ message: `👑 Top Teachers:\n\n${lines.join("\n")}` });
});

export default router;
