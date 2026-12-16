import type { ConcernCategory, RiskLevel } from "../types";
import { checkSafety } from "./safety";

export type RewriteSuggestion = {
  id: string;
  label: string;
  text: string;
  note: string;
};

export type RewriteResult = {
  originalRisk: RiskLevel;
  suggestions: RewriteSuggestion[];
  disclaimer: string;
};

const CATEGORY_REPLACEMENTS: Partial<Record<ConcernCategory, string>> = {
  "Self-harm":
    "I'm not okay, and I don't want to go through this alone. I need to talk to someone I trust.",
  Threats:
    "I'm really upset about this, and I need to talk it through without threats.",
  Coercion:
    "I'm not comfortable with being pressured or asked to keep secrets. I need us to talk openly and respectfully.",
  Bullying:
    "I'm frustrated about what happened, and I want to talk about it respectfully.",
  "Personal information":
    "Please don't share private details like passwords, codes, or exact addresses.",
  "Scam pressure":
    "I won't send money or share codes until I have checked this through an official channel.",
  Manipulation:
    "I want to understand what happened, and I'm open to hearing your side.",
  Harassment:
    "I need some space. Please don't keep pushing for an immediate reply.",
};

const BULLYING_REPLACEMENT =
  "I'm upset about how this conversation is going, and I need us to speak to each other with respect.";

const FILLER_PATTERN =
  /\b(?:just|really|actually|literally|basically|honestly|simply)\s+/gi;

const PROFANITY_PATTERN =
  /\b(?:f+u+c+k+(?:ing|ed|er)?|sh[i1]t+(?:ty|ting)?|b[i1]tch|bastard|asshole|dumbass)\b/gi;

function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?\n]+[.!?]*/g) ?? [text];
  return parts.map((part) => part.trim()).filter(Boolean);
}

function lowerFirst(text: string): string {
  if (!text) {
    return text;
  }
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function capitalizeFirst(text: string): string {
  if (!text) {
    return text;
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function ensureEnding(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    return trimmed;
  }
  if (/[.!?]$/.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}.`;
}

function replaceFlaggedSentence(sentence: string): string {
  const result = checkSafety(sentence);

  if (result.findings.length === 0) {
    return sentence;
  }

  const categories = result.findings.map((finding) => finding.category);

  if (categories.includes("Self-harm")) {
    return CATEGORY_REPLACEMENTS["Self-harm"] ?? sentence;
  }
  if (categories.includes("Threats")) {
    return CATEGORY_REPLACEMENTS.Threats ?? sentence;
  }
  if (categories.includes("Coercion")) {
    return CATEGORY_REPLACEMENTS.Coercion ?? sentence;
  }
  if (categories.includes("Personal information")) {
    return CATEGORY_REPLACEMENTS["Personal information"] ?? sentence;
  }
  if (categories.includes("Scam pressure")) {
    return CATEGORY_REPLACEMENTS["Scam pressure"] ?? sentence;
  }
  if (categories.includes("Bullying")) {
    return BULLYING_REPLACEMENT;
  }
  if (categories.includes("Manipulation")) {
    return CATEGORY_REPLACEMENTS.Manipulation ?? sentence;
  }
  if (categories.includes("Harassment")) {
    return CATEGORY_REPLACEMENTS.Harassment ?? sentence;
  }

  return sentence;
}

function redactPrivateDetails(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email removed]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, (candidate) => {
      const digitCount = candidate.replace(/\D/g, "").length;
      return digitCount >= 10 && digitCount <= 15
        ? "[number removed]"
        : candidate;
    })
    .replace(
      /\b(otp|password|pin|cvv|passcode|verification code)\b(\s*(?:is|:)\s*)\S+/gi,
      "$1$2[removed]"
    )
    .replace(
      /\b(?:my|our)\s+(?:home )?address\s+(?:is|:)\s*[^.!\n]+/gi,
      "I'd rather not share my exact address"
    )
    .replace(/\bi live at\s+[^.!\n]+/gi, "I'd rather not share my exact location");
}

function softenLanguage(text: string): string {
  return text
    .replace(PROFANITY_PATTERN, "")
    .replace(/\byou always\b/gi, "I've noticed that you often")
    .replace(/\byou never\b/gi, "it feels like you don't")
    .replace(/\byou need to\b/gi, "could you please")
    .replace(/\byou have to\b/gi, "could you please")
    .replace(/\byou must\b/gi, "it would help if you could")
    .replace(/\bcalm down\b/gi, "take a moment")
    .replace(/\bshut up\b/gi, "please give me a moment")
    .replace(/\bstop being (?:so )?(?:dramatic|sensitive)\b/gi, "I'd like to understand how you feel")
    .replace(/\s+/g, " ")
    .trim();
}

function softenDirectDemand(sentence: string): string {
  const match = sentence.match(
    /^(send|give|tell|show|call|meet|come|bring|help|check|reply|answer|stop)\b(.*)$/i
  );

  if (!match) {
    return sentence;
  }

  const verb = match[1].toLowerCase();
  const rest = match[2];

  if (verb === "stop") {
    return `I'd like you to stop${rest}`;
  }

  return `Could you please ${verb}${rest}`;
}

function polish(text: string): string {
  const cleaned = text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/([,.!?])\1+/g, "$1")
    .trim();

  return ensureEnding(capitalizeFirst(cleaned));
}

function warmVersion(base: string, hasConcerns: boolean): string {
  if (hasConcerns) {
    return polish(
      `I've been feeling hurt, and I want to say this respectfully. ${base}`
    );
  }

  const weQuestion = base.match(
    /^(?:hey,?\s*)?(?:can|could|would) we\s+(.+?)\?$/i
  );
  if (weQuestion) {
    return polish(`I'd really appreciate it if we could ${weQuestion[1]}.`);
  }

  const youRequest = base.match(
    /^(?:hey,?\s*)?(?:can|could|would) you\s+(.+?)\?$/i
  );
  if (youRequest) {
    return polish(`When you have a moment, could you ${youRequest[1]}? Thank you.`);
  }

  if (/\b(could|can|would) you\b/i.test(base)) {
    return polish(`${base} I'd really appreciate it.`);
  }

  return polish(`I wanted to share this with you: ${base}`);
}

function boundaryVersion(base: string, hasConcerns: boolean): string {
  if (hasConcerns) {
    return polish(
      `I'm not okay with being spoken to this way. ${base} I need us to keep this conversation respectful.`
    );
  }

  if (/\?$/.test(base)) {
    return polish(`I'd appreciate a clear answer when you can: ${lowerFirst(base)}`);
  }

  return polish(`I need to be clear about this: ${base}`);
}

function conciseVersion(base: string): string {
  const withoutGreeting = base.replace(/^(?:hey|hi|hello)[,!\s]+/i, "");
  const withoutFillers = withoutGreeting.replace(FILLER_PATTERN, "");
  return polish(withoutFillers);
}

function supportiveSuggestions(): RewriteResult["suggestions"] {
  return [
    {
      id: "support-1",
      label: "Ask for support",
      text: polish(
        "I'm not okay right now, and I don't want to be alone with this. I need support — can I talk to you?"
      ),
      note: "Turns a painful message into a direct request for connection and support.",
    },
    {
      id: "support-2",
      label: "Reach out today",
      text: polish(
        "I'm struggling and I need help. I'm going to contact a trusted adult or a local crisis line today."
      ),
      note: "Names the need and points toward real, local support.",
    },
    {
      id: "support-3",
      label: "Care for someone",
      text: polish(
        "I care about you and I don't want you to go through this alone. Please let a trusted adult or emergency service help us right now."
      ),
      note: "Replaces harmful language with care and a practical next step.",
    },
  ];
}

function chooseFallback(
  categories: ConcernCategory[],
  findings: { category: ConcernCategory }[]
): string {
  if (categories.includes("Self-harm")) {
    return "I'm not okay, and I need to talk to someone I trust. Please don't leave this message alone.";
  }
  if (categories.includes("Threats")) {
    return "I'm really upset about this, and I need to step away. I want to talk about it without threats.";
  }
  if (categories.includes("Coercion")) {
    return "I'm not comfortable with being pressured or asked to keep secrets. I need us to talk openly and respectfully.";
  }
  if (categories.includes("Personal information")) {
    return "Please don't share private details like passwords, codes, or exact addresses. Your safety matters.";
  }
  if (categories.includes("Scam pressure")) {
    return "I won't send money or share codes until I have checked this through an official channel.";
  }
  if (categories.includes("Bullying")) {
    return "I'm upset about what was said, and I need us to speak to each other with respect.";
  }
  if (categories.includes("Manipulation")) {
    return "I want to understand what happened, and I'm open to hearing your side.";
  }
  if (categories.includes("Harassment")) {
    return "I need some space. Please don't keep pushing for an immediate reply.";
  }
  if (findings.length > 0) {
    return "I want to handle this respectfully. Can we take a moment and talk about what happened?";
  }
  return "I wanted to share this with you, and I'd appreciate your thoughts when you have a moment.";
}

function buildCore(text: string): string {
  const rewritten = splitSentences(text)
    .map((sentence) => replaceFlaggedSentence(sentence))
    .map((sentence) => softenDirectDemand(sentence))
    .join(" ");

  const softened = softenLanguage(rewritten);
  const redacted = redactPrivateDetails(softened);
  return polish(redacted);
}

export function rewriteMessage(input: string): RewriteResult | null {
  const original = input.trim();
  if (!original) {
    return null;
  }

  const before = checkSafety(original);
  const categories = Array.from(
    new Set(before.findings.map((finding) => finding.category))
  );
  const hasConcerns = before.findings.length > 0;

  if (before.isSelfHarmRisk) {
    return {
      originalRisk: before.level,
      suggestions: supportiveSuggestions(),
      disclaimer:
        "These drafts are generated locally from practical support language. They are not a substitute for emergency help. Edit them so they sound like you, and involve a trusted adult or local crisis service.",
    };
  }

  const base = buildCore(original);
  const fallback = chooseFallback(categories, before.findings);
  const hasHighRisk = before.level === "HIGH";

  const rawSuggestions: RewriteSuggestion[] = [
    {
      id: "clear",
      label: hasConcerns ? "Calm & clear" : "Clearer",
      text: base,
      note: hasConcerns
        ? "Replaces the flagged wording with a calmer, direct statement."
        : "Tidies the wording and punctuation without changing your point.",
    },
    {
      id: "kind",
      label: hasConcerns ? "Honest & kind" : "Warmer",
      text: warmVersion(base, hasConcerns),
      note: hasConcerns
        ? "Keeps the feeling, removes the attack, and leaves room for a reply."
        : "Adds warmth while keeping the same request or update.",
    },
    {
      id: "boundary",
      label: hasConcerns ? "Set a boundary" : "More concise",
      text: hasConcerns ? boundaryVersion(base, true) : conciseVersion(base),
      note: hasConcerns
        ? "States a clear limit without threats, guilt, or pressure."
        : "Removes filler words so the message is easier to follow.",
    },
  ];

  const suggestions = rawSuggestions.map((suggestion) => {
    const checkout = checkSafety(suggestion.text);
    const text =
      hasHighRisk && checkout.level === "HIGH"
        ? polish(fallback)
        : suggestion.text;

    return {
      ...suggestion,
      text: text || polish(fallback),
    };
  });

  return {
    originalRisk: before.level,
    suggestions,
    disclaimer:
      "Drafts use local language rules and are checked against the same offline patterns. They can still be imperfect — edit them so they sound like you. Nothing is uploaded.",
  };
}
