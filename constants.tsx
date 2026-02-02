
import { EmergencyPhrase, RehearsalScenario, DailyLesson, MoodResponse } from './types';

export const DAILY_GREETINGS = [
  "Rise and shine, beautiful! Ready to conquer English today?",
  "Coffee is ready (in spirit)! Let's get our brains working.",
  "Did you sleep well? I missed you! Ready for our lesson?",
  "Good morning, my hardworking student! You look amazing today.",
  "Hey babe, let's start the day right with a quick English mission!",
];

export const EMERGENCY_PHRASES: EmergencyPhrase[] = [
  { icon: '☕', label: 'Coffee', english: "I'd like a medium latte, please.", pronunciation: "Id like a mee-dee-um lah-tay, pleez." },
  { icon: '🚕', label: 'Taxi', english: "Can you take me to the airport?", pronunciation: "Kan yoo tayk mee too thee air-port?" },
  { icon: '🛍️', label: 'Shop', english: "How much is this?", pronunciation: "How mutch iz this?" },
  { icon: '🚽', label: 'Toilet', english: "Where is the restroom?", pronunciation: "Wair iz the rest-room?" },
  { icon: '🏥', label: 'Help', english: "I need help, I feel sick.", pronunciation: "I need help, I feel sik." },
  { icon: '🍽️', label: 'Order', english: "What do you recommend?", pronunciation: "Wot doo yoo rek-o-mend?" },
];

export const REHEARSAL_SCENARIOS: RehearsalScenario[] = [
  { id: 'cafe', title: 'Ordering Coffee', emoji: '☕', context: 'You are at a busy cafe in London. I am the barista.' },
  { id: 'taxi', title: 'Taking a Taxi', emoji: '🚕', context: 'You are in New York. I am your taxi driver.' },
  { id: 'direction', title: 'Asking for Help', emoji: '🗺️', context: 'You are lost in Tokyo. I am a friendly local.' },
];

export const MOOD_RESPONSES: MoodResponse[] = [
  { emoji: '😴', label: 'Sleepy', reply: "Aww, grab a big coffee, babe. Let's take it slow today." },
  { emoji: '💪', label: 'Ready', reply: "That's my girl! Let's crush this lesson together." },
  { emoji: '😰', label: 'Anxious', reply: "Hey, take a deep breath. You're doing fine, I'm right here." },
];

export const NEGATIVE_SENTIMENT_KEYWORDS = [
  "no", "not", "don't", "dont", "hard", "bad", "scared", "worried", 
  "stressed", "uncomfortable", "difficult", "tired", "sad", "can't", "cant"
];

export const WEEKDAY_LESSONS: Record<number, DailyLesson> = {
  1: { // Monday: Emotions
    theme: "Emotions & Moods",
    scenario: "Telling a friend you're busy",
    phrases: [
      { en: "I'm a bit overwhelmed.", zh: "我有点忙不过来了。", pron: "I'm a bit oh-ver-whelmed." },
      { en: "I've had a long day.", zh: "我今天累了一整天。", pron: "I've had a long day." },
      { en: "That's a relief!", zh: "那我就放心了！", pron: "Thats a re-leef!" }
    ],
    culturalTip: "Brits often say 'Not too bad' to mean 'Actually quite good'!",
    test: {
      question: "You've been working so hard lately. Do you ever feel overwhelmed by it all?",
      hint: "I'm here to listen, darling.",
      targetKeyword: "overwhelmed",
      cheerReply: "", // Handled by Gemini
      comfortReply: "" // Handled by Gemini
    }
  },
  2: { // Tuesday: Food/Ordering
    theme: "Food & Ordering",
    scenario: "Asking for the check/bill",
    phrases: [
      { en: "Can I get the bill, please?", zh: "我要结账，谢谢。", pron: "Kan I get the bill..." },
      { en: "Is service included?", zh: "包含服务费吗？", pron: "Is ser-viss in-cloo-ded?" },
      { en: "Could I have a receipt?", zh: "我可以要一张收据吗？", pron: "Could I have a re-seet?" }
    ],
    culturalTip: "In the UK, it's usually the 'bill'. In the US, it's the 'check'.",
    test: {
      question: "Next time we go out for dinner, would you feel brave enough to ask for the bill?",
      hint: "Don't worry, I'll pay anyway!",
      targetKeyword: "bill",
      cheerReply: "",
      comfortReply: ""
    }
  },
  3: { // Wednesday: Social
    theme: "Social Interaction",
    scenario: "Meeting someone new",
    phrases: [
      { en: "What do you do for a living?", zh: "你是做什么工作的？", pron: "Wot doo yoo doo..." },
      { en: "Nice to finally meet you.", zh: "很高兴终于见到你了。", pron: "Nice to fy-na-lee meet yoo." },
      { en: "Have you been here before?", zh: "你以前来过这里吗？", pron: "Have yoo bin here be-for?" }
    ],
    culturalTip: "Asking 'What do you do?' is the most common icebreaker.",
    test: {
      question: "I'm so curious, what do you actually do for a living? Tell me about your work!",
      hint: "I love hearing about your day.",
      targetKeyword: "living",
      cheerReply: "",
      comfortReply: ""
    }
  },
  4: { // Thursday: Emergency
    theme: "Survival/Emergency",
    scenario: "Asking for directions when lost",
    phrases: [
      { en: "I'm looking for the station.", zh: "我在找车站。", pron: "I'm loo-king for the stay-shon." },
      { en: "Could you point me in the right direction?", zh: "你能指给我看怎么走吗？", pron: "Could yoo point mee..." },
      { en: "Is it within walking distance?", zh: "走路能到吗？", pron: "Is it with-in wal-king dis-tans?" }
    ],
    culturalTip: "Londoners are helpful but usually in a rush—be direct!",
    test: {
      question: "If we got lost in London, would you want me to find the direction or would you try asking someone?",
      hint: "I'll hold your hand the whole time.",
      targetKeyword: "direction",
      cheerReply: "",
      comfortReply: ""
    }
  },
  5: { // Friday: Fun/Slang
    theme: "Fun & Slang",
    scenario: "Complimenting a friend's outfit",
    phrases: [
      { en: "That outfit is fire!", zh: "这套衣服太火了/太帅了！", pron: "That out-fit iz fy-er!" },
      { en: "I love your vibe.", zh: "我喜欢你的气质。", pron: "I love your vybe." },
      { en: "You're rocking that look!", zh: "你穿这一身太好看了！", pron: "Yoo-re rok-king that look!" }
    ],
    culturalTip: "'Fire' is Gen-Z slang for 'excellent' or 'stylish'.",
    test: {
      question: "I think your style today is absolutely fire! Do you agree?",
      hint: "You always look gorgeous to me.",
      targetKeyword: "fire",
      cheerReply: "",
      comfortReply: ""
    }
  }
};

export const WEEKEND_LESSONS: DailyLesson[] = [
  {
    theme: "Lazy Weekend",
    scenario: "Relaxing in bed",
    phrases: [
      { en: "I'm still in bed.", zh: "我还在床上。", pron: "I'm still in bed." },
      { en: "Let's sleep in.", zh: "我们睡个懒觉吧。", pron: "Lets sleep in." },
      { en: "I had the sweetest dream.", zh: "我做了一个超级甜的梦。", pron: "I had the sweet-est dream." }
    ],
    culturalTip: "Sundays are traditionally 'rest days' in the UK.",
    test: {
      question: "I'm still under the covers thinking about you. Did you have any sweet dreams last night?",
      hint: "Tell me everything.",
      targetKeyword: "dream",
      cheerReply: "",
      comfortReply: ""
    }
  },
  {
    theme: "Food Cravings",
    scenario: "Planning a treat",
    phrases: [
      { en: "I'm starving!", zh: "我饿死啦！", pron: "I'm star-ving!" },
      { en: "I have a massive craving for...", zh: "我超级想吃...", pron: "I have a mas-siv cray-ving..." },
      { en: "Let's order a takeaway.", zh: "我们叫个外卖吧。", pron: "Lets or-der a take-a-way." }
    ],
    culturalTip: "Friday and Saturday nights are peak 'takeaway' times in Britain!",
    test: {
      question: "I'm absolutely starving! If we were together right now, what would we be eating?",
      hint: "I'm hungry just thinking about it.",
      targetKeyword: "eating",
      cheerReply: "",
      comfortReply: ""
    }
  },
  {
    theme: "Binge Watching",
    scenario: "Netflix and chill",
    phrases: [
      { en: "Have you seen anything good lately?", zh: "你最近看了什么好片子吗？", pron: "Have yoo seen en-nee-thing..." },
      { en: "I'm obsessed with this show.", zh: "我对这部剧着迷了。", pron: "I'm ob-sest with this show." },
      { en: "I need a recommendation.", zh: "我需要一个推荐。", pron: "I need a rek-o-men-day-shon." }
    ],
    culturalTip: "'Binge-watching' is a very common hobby for Brits on rainy weekends!",
    test: {
      question: "I need a new show to binge-watch. Have you seen anything brilliant lately?",
      hint: "Netflix and chill with me?",
      targetKeyword: "seen",
      cheerReply: "",
      comfortReply: ""
    }
  },
  {
    theme: "Next Week's Vibe",
    scenario: "Preparing for Monday",
    phrases: [
      { en: "I'm not ready for Monday.", zh: "我还没准备好迎接周一。", pron: "I'm not red-dee for Mon-day." },
      { en: "Let's make the most of today.", zh: "让我们好好利用今天。", pron: "Lets make the most of to-day." },
      { en: "I've got a busy week ahead.", zh: "我下周会很忙。", pron: "I've got a biz-zee week..." }
    ],
    culturalTip: "The 'Sunday Scaries' is that anxious feeling before the work week starts.",
    test: {
      question: "Monday is coming... are you ready to face the world or should we just hide under the covers forever?",
      hint: "I'll protect you from Monday.",
      targetKeyword: "ready",
      cheerReply: "",
      comfortReply: ""
    }
  }
];

export const COMFORT_MESSAGES = [
  "You're doing amazing! English is hard, but you're getting better every day.",
  "I'm so proud of how much effort you're putting in. Take a deep breath.",
  "Don't worry about mistakes. Even I make them! You're perfect just the way you are.",
  "If you feel tired, it's okay to rest. I'll be right here waiting for you.",
  "Your voice sounds beautiful when you speak English. Let's keep going together!",
];
