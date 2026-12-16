export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Phishing & Urgency',
    question:
      'You get a text: "Your bank account will lock in 2 hours! Reply with your 6-digit OTP to stay active." What is the safest move?',
    options: [
      'Reply quickly with the code so your account stays open.',
      'Ignore the text and check your bank via its official app.',
      'Click the link in the message just to see who sent it.',
    ],
    correctIndex: 1,
    explanation:
      'Real banks never ask for one-time passcodes (OTPs) over chat or create panic with countdown threats. Always verify inside the official app or website.',
  },
  {
    id: 'q2',
    topic: 'De-escalation',
    question:
      'A friend sends an angry message in ALL CAPS blaming you for a misunderstanding. What response keeps things constructive?',
    options: [
      'Reply in ALL CAPS right back to defend yourself.',
      'Pause, breathe, and use an "I" statement to clarify.',
      'Tell them they are crazy and overreacting.',
    ],
    correctIndex: 1,
    explanation:
      'Matching anger escalates conflict, and dismissing feelings shuts down trust. Pausing and sharing your perspective calmly invites real dialogue.',
  },
  {
    id: 'q3',
    topic: 'Spotting Manipulation',
    question:
      'Someone writes: "If you really cared about me, you would send that photo and not tell anyone." Which red flag is this?',
    options: [
      'Guilt-tripping paired with secrecy pressure.',
      'Normal polite boundary-setting.',
      'Friendly constructive feedback.',
    ],
    correctIndex: 0,
    explanation:
      'Healthy relationships never use guilt ("if you really cared") or secrecy ("don\'t tell anyone") to push past your comfort zone.',
  },
  {
    id: 'q4',
    topic: 'Healthy Boundaries',
    question:
      'You are exhausted and a group chat keeps pressuring you to join late-night drama. How do you set a clear boundary?',
    options: [
      'Insult everyone so they leave you alone.',
      '"I need to log off and rest tonight. Talk tomorrow."',
      'Stay up reading everything while pretending you agree.',
    ],
    correctIndex: 1,
    explanation:
      'A clear boundary is short, calm, and focused on your own limits without attacking others or abandoning your needs.',
  },
  {
    id: 'q5',
    topic: 'Online Safety',
    question:
      'Someone you just met online offers fast money if you buy gift cards and read them the codes. What is happening?',
    options: [
      'A standard remote job bonus.',
      'A classic advance-fee / gift-card scam.',
      'A safe way to verify your identity.',
    ],
    correctIndex: 1,
    explanation:
      'Gift card codes act like untraceable cash. Legitimate employers and friends never ask you to pay or verify using gift cards.',
  },
  {
    id: 'q6',
    topic: 'Emotional Regulation',
    question:
      'Your heart is racing after reading a hurtful message online. What helps before you type a reply?',
    options: [
      'Send the first angry draft immediately.',
      'Take 60 seconds for slow exhales or talk to someone trusted.',
      'Refresh the chat repeatedly until they apologize.',
    ],
    correctIndex: 1,
    explanation:
      'Slow breathing (especially a longer exhale) lowers your stress response so you can respond intentionally instead of impulsively.',
  },
  {
    id: 'q7',
    topic: 'Gaslighting Awareness',
    question:
      'When you calmly bring up something hurtful someone wrote, they reply: "You imagined that, stop making things up." What is this?',
    options: [
      'Gaslighting — trying to make you doubt your memory.',
      'Active listening and accountability.',
      'A technical typo.',
    ],
    correctIndex: 0,
    explanation:
      'Denying documented facts or labeling your feelings as "made up" is a manipulation tactic. Trust your records and talk with a trusted person if unsure.',
  },
  {
    id: 'q8',
    topic: 'Peer Support',
    question:
      'A close friend texts you that they feel hopeless and overwhelmed. What is the best first step?',
    options: [
      'Tell them to just cheer up and ignore it.',
      'Listen without judgment and encourage trusted adult/helpline support.',
      'Post their message publicly to get advice.',
    ],
    correctIndex: 1,
    explanation:
      'Warm, private listening combined with connecting them to a trusted person or trained helpline (like 988) offers real, safe care.',
  },
  {
    id: 'q9',
    topic: 'AI Voice & Deepfake Scams',
    question:
      'You get a frantic voice note that sounds like a relative asking for urgent money, but the number is unknown. What should you do?',
    options: [
      'Send the money immediately because the voice sounds real.',
      'Hang up and call your relative directly on their saved trusted number.',
      'Reply asking for their bank details.',
    ],
    correctIndex: 1,
    explanation:
      'AI voice cloning can mimic familiar voices from short clips. Always verify by calling back on a known, saved trusted number.',
  },
  {
    id: 'q10',
    topic: 'Digital Footprint',
    question:
      'A stranger in a gaming chat asks for your school name and home neighborhood to "send a free gift." What is the safest response?',
    options: [
      'Share your neighborhood but not your street.',
      'Refuse, block/mute if pressured, and tell a trusted adult.',
      'Give them your friend’s address instead.',
    ],
    correctIndex: 1,
    explanation:
      'Never share personal location details like your school or neighborhood online. Real friends and safe platforms do not need your address for digital rewards.',
  },
];
