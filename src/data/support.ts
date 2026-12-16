export type NextStep = {
  title: string;
  body: string;
};

export type Helpline = {
  region: string;
  name: string;
  contact: string;
  detail: string;
  dial?: string;
};

export const SUPPORT_MESSAGES = [
  "You deserve to feel heard.",
  "Your feelings are valid, even when they are hard to explain.",
  "You do not have to handle everything on your own.",
  "Asking for help is a sign of strength, not weakness.",
  "Taking a pause is allowed. You can come back when you are ready.",
];

export const TRUSTED_ADULT_STEPS = [
  "Choose someone who listens without judging you: a parent, carer, teacher, school counsellor, coach, or relative.",
  "You do not need every detail ready. You can start with: \"Something happened online and I need help. Can I show you?\"",
  "Show them the messages if you feel able. You are allowed to share enough for them to understand, not everything.",
  "If the first person does not take it seriously, try someone else. Keep trying until you feel heard.",
  "If there is immediate danger, contact your local emergency services. Do not wait.",
];

export const TRUSTED_ADULT_SCRIPT =
  "Something happened online and I need help. Can I show you?";

export const NEXT_STEPS: NextStep[] = [
  {
    title: "Save the evidence",
    body: "Take screenshots before deleting anything. Keep the dates, usernames, and the messages themselves. You do not have to reply to keep a record.",
  },
  {
    title: "Create some distance",
    body: "Mute, block, or report the account when you are ready. You do not owe anyone an explanation for protecting your peace. Reporting is not the same as getting revenge.",
  },
  {
    title: "Tell someone you trust",
    body: "You do not have to carry this alone. A trusted adult can help you decide what to do next, and a friend can stay with you while you do it.",
  },
  {
    title: "Protect your accounts",
    body: "Change any password you may have shared, turn on two-factor authentication, and never send one-time codes. Use the official app or website instead of links in messages.",
  },
];

export const GROUNDING_STEPS = [
  "Name 5 things you can see.",
  "Notice 4 things you can feel.",
  "Listen for 3 things you can hear.",
  "Find 2 things you can smell.",
  "Name 1 thing you can taste.",
];

export const HELPLINES: Helpline[] = [
  {
    region: "India",
    name: "Emergency services",
    contact: "112",
    detail: "Immediate danger or medical emergency.",
    dial: "112",
  },
  {
    region: "India",
    name: "Childline",
    contact: "1098",
    detail: "Free, 24-hour help for children and young people.",
    dial: "1098",
  },
  {
    region: "India",
    name: "iCall",
    contact: "9152987821",
    detail: "Counselling support by phone.",
    dial: "9152987821",
  },
  {
    region: "India",
    name: "Vandrevala Foundation",
    contact: "1860-2662-345",
    detail: "Mental health support and crisis counselling.",
    dial: "18602662345",
  },
  {
    region: "US & Canada",
    name: "988 Suicide & Crisis Lifeline",
    contact: "Call or text 988",
    detail: "Free, confidential crisis support.",
    dial: "988",
  },
  {
    region: "UK & Ireland",
    name: "Samaritans",
    contact: "116 123",
    detail: "Free listening support, any time.",
    dial: "116123",
  },
  {
    region: "Australia",
    name: "Lifeline",
    contact: "13 11 14",
    detail: "Crisis support and suicide prevention.",
    dial: "131114",
  },
];

export const HELPLINE_NOTE =
  "Numbers can change and coverage varies. NEXUS cannot verify them offline. If your country is not listed, contact your local emergency number or a trusted adult.";
