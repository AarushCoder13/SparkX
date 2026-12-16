export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  takeaway: string;
};

export type QuizModule = {
  id: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
};

export const QUIZ_MODULES: QuizModule[] = [
  {
    id: "respect",
    title: "Respect & boundaries",
    subtitle: "Healthy communication works online too.",
    questions: [
      {
        id: "respect-1",
        prompt:
          "A friend says, \"I don't want to share my password.\" What is the most respectful response?",
        options: [
          "Ask again until they agree.",
          "Accept it — a password is private, even between friends.",
          "Tell them they are being dramatic.",
          "Share it with other people to prove a point.",
        ],
        correctIndex: 1,
        explanation:
          "A password protects an account, not just a friendship. A boundary does not need a reason, and accepting \"no\" the first time is part of respecting someone.",
        takeaway: "A \"no\" about privacy is a complete answer.",
      },
      {
        id: "respect-2",
        prompt:
          "Someone keeps messaging you after you ask them to stop. What is the healthiest next step?",
        options: [
          "Reply angrily every time.",
          "Keep replying so they do not get upset.",
          "Stop responding, save evidence, mute or block, and tell someone you trust.",
          "Share their private messages online.",
        ],
        correctIndex: 2,
        explanation:
          "You are allowed to end a conversation that feels uncomfortable. Saving evidence keeps your options open, while muting or blocking reduces the pressure. A trusted person can help you decide what to do next.",
        takeaway: "You can take space without apologising for it.",
      },
      {
        id: "respect-3",
        prompt: "Which reply respects a \"no\"?",
        options: [
          "\"You'll regret saying no.\"",
          "\"If you loved me, you'd say yes.\"",
          "\"No worries — thanks for telling me. Maybe another time.\"",
          "\"I'll keep asking until you change your mind.\"",
        ],
        correctIndex: 2,
        explanation:
          "Respecting a \"no\" means not punishing, pressuring, or bargaining. It is fine to feel disappointed, but the other person still gets to decide.",
        takeaway: "Disappointment is allowed; pressure is not.",
      },
      {
        id: "respect-4",
        prompt: "What usually makes a message easier to hear?",
        options: [
          "Naming your feeling without insulting the other person.",
          "Using all capital letters so your point is clear.",
          "Bringing up everything the other person has ever done wrong.",
          "Threatening to share their secrets.",
        ],
        correctIndex: 0,
        explanation:
          "\"I felt left out when the plan changed\" is easier to respond to than \"You are a terrible friend.\" You can be honest and clear without attacking.",
        takeaway: "Say what happened, how it felt, and what you need.",
      },
      {
        id: "respect-5",
        prompt:
          "A friend posts a photo of you and you feel uncomfortable. What can you say?",
        options: [
          "\"Post it or I'm not your friend.\"",
          "\"I'd rather not have that photo shared. Please take it down.\"",
          "Nothing — friends are not allowed to have boundaries.",
          "Share an embarrassing photo of them first.",
        ],
        correctIndex: 1,
        explanation:
          "You can ask for a photo of yourself to be removed without turning it into a fight. A clear request plus a boundary is enough: \"I'd rather not have that shared. Please take it down.\"",
        takeaway: "Boundaries can be calm, short, and clear.",
      },
    ],
  },
  {
    id: "pressure",
    title: "Spot the pressure",
    subtitle: "Recognise manipulation, coercion and scams.",
    questions: [
      {
        id: "pressure-1",
        prompt:
          "\"Don't tell anyone about this — it's our secret.\" Why can this be a warning sign?",
        options: [
          "Secrets are always wrong.",
          "It can isolate you from people who could help.",
          "It proves the person trusts you completely.",
          "It means the message is urgent.",
        ],
        correctIndex: 1,
        explanation:
          "Some secrets are harmless, but being told to hide something from every adult can cut you off from support. You are allowed to talk to someone you trust, especially if you feel unsafe.",
        takeaway: "Healthy people do not require total secrecy.",
      },
      {
        id: "pressure-2",
        prompt:
          "\"You're overreacting. That never happened.\" This is an example of…",
        options: [
          "A clear apology.",
          "Gaslighting — making you doubt your own experience.",
          "A healthy boundary.",
          "A compliment.",
        ],
        correctIndex: 1,
        explanation:
          "Dismissing what you remember or calling you irrational can make you doubt yourself. You do not have to win the argument; write down what happened and check with someone who was not involved.",
        takeaway: "You are allowed to trust your own memory.",
      },
      {
        id: "pressure-3",
        prompt:
          "Someone says, \"Send me money or I'll post your photos.\" What is this?",
        options: [
          "A joke you should ignore.",
          "Sextortion and blackmail — a serious situation you should report.",
          "A normal request between friends.",
          "A misunderstanding you caused.",
        ],
        correctIndex: 1,
        explanation:
          "Using private images to demand money or more images is blackmail. It is not your fault. Do not pay or send more. Save the messages, stop replying, tell a trusted adult, and report the account to the platform and local authorities.",
        takeaway: "Blackmail is never the victim's fault.",
      },
      {
        id: "pressure-4",
        prompt: "\"If you really cared, you'd do this for me.\" This uses…",
        options: [
          "Emotional pressure and guilt.",
          "A clear, fair request.",
          "Evidence and facts.",
          "A healthy compromise.",
        ],
        correctIndex: 0,
        explanation:
          "This sentence makes care conditional on giving in. A fair request leaves room for \"no\" without threatening the relationship.",
        takeaway: "Care is not a payment for compliance.",
      },
      {
        id: "pressure-5",
        prompt:
          "A message says, \"Your account is locked. Send your OTP now.\" What should you do?",
        options: [
          "Send the OTP quickly before the account closes.",
          "Reply with your password instead.",
          "Never share the OTP; check the official app or website yourself.",
          "Forward it to friends so they can help.",
        ],
        correctIndex: 2,
        explanation:
          "One-time codes are the keys to your account. Genuine support staff do not ask you to send them in a message. Open the official app or type the official address yourself, and never use a link from the message.",
        takeaway: "No legitimate person needs your OTP.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy & getting help",
    subtitle: "Protect yourself and support a friend.",
    questions: [
      {
        id: "privacy-1",
        prompt: "Which of these is safest to avoid posting publicly?",
        options: [
          "A drawing you made.",
          "Your home address and school timetable.",
          "A favourite song lyric.",
          "A photo of your lunch.",
        ],
        correctIndex: 1,
        explanation:
          "Your address and daily routine can reveal where you are and when. Share them only with people you trust, and check the audience before you post.",
        takeaway: "Location plus routine is sensitive information.",
      },
      {
        id: "privacy-2",
        prompt:
          "You receive a threatening message. What is a useful first step?",
        options: [
          "Delete everything immediately.",
          "Save screenshots and tell a trusted adult.",
          "Threaten them back.",
          "Post their message publicly with their personal details.",
        ],
        correctIndex: 1,
        explanation:
          "Evidence helps you, a trusted adult, and the platform understand what happened. Do not retaliate or expose the other person's private details. Get support while you decide what to do.",
        takeaway: "Save first, then get support.",
      },
      {
        id: "privacy-3",
        prompt: "Who counts as a trusted adult?",
        options: [
          "Only a parent.",
          "Only a teacher.",
          "Anyone you feel safe with who listens and can help — such as a parent, carer, teacher, counsellor, or relative.",
          "A stranger who sends you a direct message.",
        ],
        correctIndex: 2,
        explanation:
          "A trusted adult is someone who takes you seriously and acts in your interest. It can be a parent, carer, teacher, counsellor, coach, or relative. If the first person does not listen, you can try someone else.",
        takeaway: "Keep trying until you feel heard.",
      },
      {
        id: "privacy-4",
        prompt:
          "A friend tells you they are being bullied online. What helps most?",
        options: [
          "Tell them to ignore it and never mention it again.",
          "Blame them for being online.",
          "Listen, take it seriously, and help them tell an adult they trust.",
          "Share the bully's messages with everyone.",
        ],
        correctIndex: 2,
        explanation:
          "Believing a friend and helping them find support matters more than having the perfect advice. Avoid sharing their private messages without permission. If they are in danger, involve an adult.",
        takeaway: "Listen first; help them find support next.",
      },
      {
        id: "privacy-5",
        prompt: "If you are in immediate danger, what should you do?",
        options: [
          "Wait for the other person to stop.",
          "Contact local emergency services and a trusted adult right away.",
          "Delete all the evidence.",
          "Keep it a secret.",
        ],
        correctIndex: 1,
        explanation:
          "Immediate danger is an emergency. Contact your local emergency number and a trusted adult. Do not delete evidence before help arrives unless you have been told to by someone you trust.",
        takeaway: "In immediate danger, get urgent help.",
      },
    ],
  },
];

export function getQuizModule(moduleId: string): QuizModule {
  return QUIZ_MODULES.find((module) => module.id === moduleId) ?? QUIZ_MODULES[0];
}

export function countCorrect(
  module: QuizModule,
  answers: ReadonlyArray<number | null>
): number {
  return module.questions.reduce((total, question, index) => {
    return total + (answers[index] === question.correctIndex ? 1 : 0);
  }, 0);
}
