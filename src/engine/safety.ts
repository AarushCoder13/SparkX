import type {
  ConcernCategory,
  Finding,
  FindingSeverity,
  RiskLevel,
  SafetyResult,
} from "../types";

type Rule = {
  id: string;
  category: ConcernCategory;
  severity: FindingSeverity;
  title: string;
  explanation: string;
  advice: string;
  patterns: RegExp[];
};

/**
 * A deliberately transparent, offline rule set. It is not an AI model and it
 * does not try to be one. Each rule explains what it noticed and what the
 * person can do next.
 */
const RULES: Rule[] = [
  {
    id: "threat-of-violence",
    category: "Threats",
    severity: "high",
    title: "A threat of physical harm",
    explanation:
      "The message appears to threaten someone with violence. Threats can be frightening even when the sender says they are joking.",
    advice:
      "Do not reply in anger. Move away from the conversation if you can, save what was sent, and tell someone you trust. If there is immediate danger, contact your local emergency services.",
    patterns: [
      /\b(?:i(?:'ll| will| am going to|'m going to|'m gonna| am gonna)|we(?:'ll| will)|you(?:'re| are) (?:going to|gonna)|someone (?:should|will|is going to))\s+(?:hurt|kill|beat|punch|stab|shoot|destroy|end|bury)\s+(?:you|u|him|her|them)\b/i,
      /\byou(?:'re| are) (?:going to|gonna) (?:regret|pay)\b/i,
      /\byou(?:'re| are) dead\b/i,
      /\bwatch your back\b/i,
      /\bi know where you (?:live|stay|sleep)\b/i,
      /\b(?:break|smash) your (?:face|legs|nose|bones|neck)\b/i,
      /\b(?:hunt|track) you down\b/i,
      /\bi(?:'ll| will) (?:find|get) you\b/i,
      /\b(?:go|just) die\b/i,
      /\byou(?:'d| had) better (?:be scared|watch out|run)\b/i,
    ],
  },
  {
    id: "threat-to-reputation",
    category: "Coercion",
    severity: "high",
    title: "A threat to expose or humiliate",
    explanation:
      "The message seems to use private photos, screenshots, or secrets as leverage. That is blackmail, even if it is framed as a joke.",
    advice:
      "Do not send money, images, or more information. Save the evidence, stop replying, tell a trusted adult, and report the account on the platform where this happened.",
    patterns: [
      /\bi(?:'ll| will)\s+(?:expose|ruin|humiliate|embarrass)\s+(?:you|your (?:life|reputation))\b/i,
      /\bi(?:'ll| will)\s+(?:post|share|send|leak|show)\b[^.!?\n]{0,50}\b(?:your|ur)\b[^.!?\n]{0,25}\b(?:photos?|pictures?|pics?|screenshots?|messages?|secrets?|nudes?)\b/i,
      /\bi have (?:your|the) (?:photos?|pictures?|screenshots?|messages?)\b/i,
      /\bi(?:'ll| will) tell everyone\b[^.!?\n]{0,40}\b(?:about you|what you did|your secret)\b/i,
      /\bif you (?:tell|say|report)\b[^.!?\n]{0,60}\b(?:i(?:'ll| will)|you(?:'ll| will) (?:regret|be sorry))\b/i,
    ],
  },
  {
    id: "sexual-pressure",
    category: "Coercion",
    severity: "high",
    title: "Pressure to send intimate images",
    explanation:
      "The message asks for nude or intimate images. Pressuring someone for images is not respectful, and sharing intimate images of a minor is illegal in many places.",
    advice:
      "You do not owe anyone images. Do not send anything, save the messages, block and report the account, and tell a trusted adult.",
    patterns: [
      /\b(?:send|show)\s+(?:me\s+)?(?:nudes?|naked (?:photos?|pictures?|pics?)|pictures? of you(?:r body)?|pics? of you(?:r body)?)\b/i,
      /\b(?:send|show)\s+(?:me\s+)?(?:your|ur)\s+(?:body|chest|underwear)\b/i,
    ],
  },
  {
    id: "coercive-secrecy",
    category: "Coercion",
    severity: "caution",
    title: "A request to keep something secret",
    explanation:
      "The message asks someone not to tell anyone. Some secrets are harmless, but secrecy can also isolate someone from the people who could help them. Context matters.",
    advice:
      "You are allowed to talk to someone you trust, especially if a secret makes you feel unsafe or uncomfortable. A caring person will not ask you to cut yourself off from support.",
    patterns: [
      /\bdon'?t (?:tell|say anything to|mention this to) (?:anyone|anybody|your (?:parents|mom|mum|dad|teacher)|a teacher)\b/i,
      /\bkeep (?:this|it) (?:a )?secret\b/i,
      /\bour little secret\b/i,
      /\bno one (?:needs to|has to|should) know\b/i,
    ],
  },
  {
    id: "coercive-ultimatum",
    category: "Coercion",
    severity: "high",
    title: "An ultimatum or emotional pressure",
    explanation:
      "The message appears to make love, friendship, or safety conditional on doing what the sender wants. This can be a form of emotional manipulation.",
    advice:
      "A healthy request leaves room for a real answer. You do not have to earn care by giving in to pressure. Pause the conversation and talk it through with someone you trust.",
    patterns: [
      /\bif you (?:really )?(?:loved|cared about|trusted) me\b/i,
      /\byou owe me\b/i,
      /\bdo (?:what|as) i say\b/i,
      /\bi(?:'ll| will) hurt myself if you\b/i,
      /\bif you (?:leave|say no|refuse)\b[^.!?\n]{0,50}\b(?:i(?:'ll| will)|you(?:'ll| will))\b/i,
      /\byou(?:'re| are) (?:mine|not allowed to (?:say no|leave|talk to))\b/i,
      /\byou can'?t (?:say no|leave|talk to anyone else)\b/i,
    ],
  },
  {
    id: "manipulation",
    category: "Manipulation",
    severity: "caution",
    title: "Dismissive or gaslighting language",
    explanation:
      "The message appears to deny someone's experience or call them irrational. Repeated comments like these can make a person doubt their own memory and feelings.",
    advice:
      "You are allowed to trust your experience. Write down what happened, keep the messages, and check the facts with someone who was not involved.",
    patterns: [
      /\byou(?:'re| are) (?:so )?(?:crazy|insane|paranoid|delusional|unstable)\b/i,
      /\byou(?:'re| are) (?:overreacting|too sensitive|being dramatic|imagining (?:things|it))\b/i,
      /\bthat (?:never|didn'?t) happen\b/i,
      /\byou(?:'re| are) making (?:things|it) up\b/i,
      /\bno one (?:will|would) believe you\b/i,
      /\byou made me (?:do|say) (?:it|that)\b/i,
      /\blook what you made me do\b/i,
      /\bafter everything i(?:'ve| have) done for you\b/i,
    ],
  },
  {
    id: "bullying-insults",
    category: "Bullying",
    severity: "caution",
    title: "Insulting or degrading language",
    explanation:
      "The message uses an insult or a degrading label. This can humiliate someone, make them feel unsafe, and escalate a disagreement.",
    advice:
      "You do not have to accept being spoken to this way. Save the messages, avoid replying in kind, and consider muting or blocking. Tell someone you trust if it continues.",
    patterns: [
      /\b(?:you(?:'re| are)|you are)\s+(?!not\b)(?:\w+\s+){0,2}(?:worthless|pathetic|loser|idiot|stupid|dumb|useless|ugly|fat|disgusting|freak|trash|garbage|a joke|nothing)\b/i,
      /\bnobody (?:likes|wants|cares about) you\b/i,
      /\bno one (?:likes|wants|cares about) you\b/i,
      /\beveryone (?:hates|is laughing at) you\b/i,
      /\byou (?:should|deserve to) (?:be alone|suffer)\b/i,
      /\byou(?:'re| are) (?:a )?waste of (?:space|time)\b/i,
      /\b(?:stupid|dumb|ugly|fat)\s+(?:idiot|loser)\b/i,
      /\b(?:bitch|slut|whore|retard)\b/i,
      /\b(?:fuck|screw)\s+(?:you|off|yourself)\b/i,
      /\bgo to hell\b/i,
      /\bi don'?t give a (?:fuck|shit)\b/i,
    ],
  },
  {
    id: "harassment-pressure",
    category: "Harassment",
    severity: "caution",
    title: "Pressure to reply or stay in contact",
    explanation:
      "The message appears to demand an immediate reply or refuse to accept distance. One message is not automatically harassment, but repeated pressure can become controlling.",
    advice:
      "You are allowed to take space. You do not have to answer immediately. If the messages keep coming, save them, mute or block the account, and tell someone you trust.",
    patterns: [
      /\b(?:i(?:'ll| will)|i'?m going to)\s+(?:keep|continue)\s+(?:texting|calling|messaging|following|checking)\b/i,
      /\bwhy (?:won'?t|don'?t) you (?:answer|reply|talk to me)\b/i,
      /\byou can'?t (?:ignore|block) me\b/i,
      /\bi(?:'ll| will) show up at your\b/i,
      /\b(?:answer|reply|talk to) me (?:now|immediately)\b/i,
    ],
  },
  {
    id: "personal-data-request",
    category: "Personal information",
    severity: "high",
    title: "A request for private security details",
    explanation:
      "The message asks for a password, one-time code, PIN, or similar security detail. No genuine friend, bank, or support person needs these to help you.",
    advice:
      "Never share passwords or one-time codes. If you already shared one, change the password now, turn on two-factor authentication, and tell a trusted adult.",
    patterns: [
      /\b(?:send|share|tell|give|confirm|reply with|type)\b[^.!?\n]{0,50}\b(?:password|passcode|otp|one[- ]time code|pin|cvv|card number|verification code|login code)\b/i,
      /\b(?:what(?:'s| is)|where(?:'s| is))\b[^.!?\n]{0,30}\b(?:otp|password|pin|cvv|card number|verification code)\b/i,
      /\b(?:my|here(?:'s| is)|the)\s+(?:password|otp|pin|cvv|passcode|verification code)\s*(?:is|:)\s*[^\s.!?]+/i,
    ],
  },
  {
    id: "location-request",
    category: "Personal information",
    severity: "high",
    title: "A request for location or address",
    explanation:
      "The message asks for an exact address, school, or live location. This kind of information can identify where someone is and is safest shared only with people they trust.",
    advice:
      "You do not have to share your exact location. If you need to meet, choose a public place and tell someone you trust where you are going.",
    patterns: [
      /\b(?:send|share|tell|give|show)\b[^.!?\n]{0,40}\b(?:your|ur)\b[^.!?\n]{0,20}\b(?:address|location|home|school|workplace)\b/i,
      /\bwhere do you (?:live|stay)\b/i,
      /\bwhat(?:'s| is) your (?:address|home address)\b/i,
      /\b(?:my|our)\s+(?:home )?address\s+(?:is|:)\s*[^.!\n]{4,}/i,
      /\bi live at\b[^.!\n]{4,}/i,
      /\bwhat school do you (?:go to|attend)\b/i,
    ],
  },
  {
    id: "contact-detail-request",
    category: "Personal information",
    severity: "caution",
    title: "A request for contact details",
    explanation:
      "The message asks for a phone number, email address, or social handle. Contact details can identify a person and should only be shared when someone chooses to.",
    advice:
      "Take your time before sharing contact details. It is okay to keep a conversation on the platform where it started until you feel safe.",
    patterns: [
      /\b(?:what(?:'s| is)|send|share|give)\b[^.!?\n]{0,30}\b(?:phone number|mobile number|email|email address|instagram|snapchat)\b/i,
    ],
  },
  {
    id: "scam-pressure",
    category: "Scam pressure",
    severity: "caution",
    title: "Possible scam or payment pressure",
    explanation:
      "The message uses urgency, a prize, or a payment request that is common in scams. Genuine organisations do not usually ask for money or codes through a sudden message.",
    advice:
      "Do not send money, gift cards, or codes. Check the organisation through its official app or website, and ask someone you trust before acting.",
    patterns: [
      /\b(?:send|transfer|pay|wire)\b[^.!?\n]{0,40}\b(?:money|cash|dollars?|bitcoin|crypto|gift cards?|bank transfer)\b/i,
      /\b(?:you(?:'ve| have) won|you are a winner|congratulations,? you(?:'ve| have) won)\b/i,
      /\b(?:urgent|act now|limited time|last chance|final warning)\b[^.!?\n]{0,60}\b(?:pay|send|click|verify|account|prize|money)\b/i,
      /\b(?:click|tap) (?:this|the) link\b[^.!?\n]{0,40}\b(?:verify|claim|login|account|prize)\b/i,
      /\b(?:verify|confirm) your (?:account|identity|bank)\b/i,
      /\b(?:gift card|crypto|western union)\b/i,
    ],
  },
  {
    id: "self-harm-encouragement",
    category: "Self-harm",
    severity: "high",
    title: "Language that encourages self-harm",
    explanation:
      "The message appears to tell someone to hurt themselves or suggests that they would not be missed. This can cause serious harm and should be taken seriously.",
    advice:
      "Do not share this message further. If it is aimed at you, tell a trusted adult now. If it is aimed at someone else, check on them directly and involve a trusted adult or emergency service.",
    patterns: [
      /\b(?:kill|kys)\s*(?:yourself|your self|urself)\b/i,
      /\byou should (?:just )?(?:die|kill yourself)\b/i,
      /\bnobody would (?:even )?(?:miss|notice)\b/i,
      /\bthe world (?:is|would be) better without you\b/i,
    ],
  },
  {
    id: "self-harm-ideation",
    category: "Self-harm",
    severity: "high",
    title: "Language about not wanting to live",
    explanation:
      "The message mentions wanting to die or ending one's life. This is a serious sign that someone may need support right now.",
    advice:
      "If this is about you, please tell a trusted adult or a crisis line today and try not to be alone. If it is about someone else, ask them directly if they are safe, stay with them if you can, and contact emergency help if there is immediate danger.",
    patterns: [
      /\bi (?:want|wanna|need) to die\b/i,
      /\bi don'?t want to (?:live|be here)\b/i,
      /\bi(?:'m| am) (?:going to|gonna) (?:kill myself|end my life)\b/i,
      /\bi(?:'ve| have) been thinking about (?:suicide|killing myself)\b/i,
    ],
  },
];

const CATEGORY_SUGGESTIONS: Record<ConcernCategory, string[]> = {
  Threats: [
    "Take threats seriously, even if they are framed as a joke.",
    "If you feel unsafe now, contact your local emergency services.",
    "Save the messages and tell a trusted adult or friend.",
  ],
  Coercion: [
    "You are allowed to say no. You do not owe anyone secrecy, images, or money.",
    "Do not send more information or payment. Save the messages and tell someone you trust.",
    "Report the account on the platform where this happened.",
  ],
  Manipulation: [
    "You do not have to argue in the moment. Step back and check the facts with someone you trust.",
    "Write down what happened while it is fresh. Keep the messages as a record.",
  ],
  Bullying: [
    "This says more about the sender's behaviour than about you.",
    "Consider muting or blocking, and report the messages to the platform.",
    "Tell a trusted adult if this keeps happening.",
  ],
  Harassment: [
    "You do not have to reply immediately, or at all.",
    "Mute or block the account if the pressure continues.",
    "Save the messages before you block, in case you need them later.",
  ],
  "Personal information": [
    "Do not share passwords, one-time codes, or your exact location.",
    "If you already shared a password or code, change it and turn on two-factor authentication.",
    "Check the person's identity through another channel before acting.",
  ],
  "Scam pressure": [
    "Do not send money, gift cards, or codes.",
    "Verify the organisation through its official app or a number you look up yourself.",
  ],
  "Self-harm": [
    "This is not something to keep to yourself. Tell a trusted adult now.",
    "If there is immediate danger, contact your local emergency services.",
    "Open the Support tab for breathing space and guidance on talking to someone.",
  ],
};

function normalizeForMatching(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    .replace(/(\w)\1{2,}/g, "$1")
    .replace(/[^a-z0-9'!?.,\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function maskEvidence(value: string): string {
  let masked = value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email address]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone number]")
    .replace(/\b\d{4,}\b/g, "[number]")
    .replace(
      /\b(otp|password|pin|cvv|passcode|verification code)\b(\s*(?:is|:)\s*)\S+/gi,
      "$1$2[hidden]"
    )
    .replace(/\s+/g, " ")
    .trim();

  if (masked.length > 90) {
    masked = `${masked.slice(0, 87)}...`;
  }

  return masked;
}

function matchEvidence(
  raw: string,
  normalized: string,
  pattern: RegExp
): string[] {
  const evidence: string[] = [];

  for (const candidate of [raw, normalized]) {
    const match = candidate.match(pattern);
    if (match?.[0] && match[0].trim().length > 0) {
      evidence.push(maskEvidence(match[0].trim()));
    }
  }

  return Array.from(new Set(evidence)).slice(0, 2);
}

function collectRuleFindings(raw: string, normalized: string): Finding[] {
  const findings: Finding[] = [];

  for (const rule of RULES) {
    const evidence: string[] = [];

    for (const pattern of rule.patterns) {
      evidence.push(...matchEvidence(raw, normalized, pattern));
    }

    if (evidence.length > 0) {
      findings.push({
        id: rule.id,
        category: rule.category,
        severity: rule.severity,
        title: rule.title,
        explanation: rule.explanation,
        advice: rule.advice,
        evidence: Array.from(new Set(evidence)).slice(0, 2),
      });
    }
  }

  return findings;
}

function collectPersonalDataFindings(text: string): Finding[] {
  const findings: Finding[] = [];

  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
  if (hasEmail) {
    findings.push({
      id: "personal-email-present",
      category: "Personal information",
      severity: "caution",
      title: "An email address appears in the message",
      explanation:
        "Email addresses can identify a person and connect to other accounts. This is not automatically unsafe, but it is worth sharing only with people you trust.",
      advice:
        "Check who will see this message. If you did not mean to share an email address, remove it before sending.",
      evidence: ["[email address]"],
    });
  }

  const phoneCandidates = text.match(/\+?\d[\d\s().-]{7,}\d/g) ?? [];
  const hasPhoneNumber = phoneCandidates.some((candidate) => {
    const digitCount = candidate.replace(/\D/g, "").length;
    return digitCount >= 10 && digitCount <= 15;
  });

  if (hasPhoneNumber) {
    findings.push({
      id: "personal-phone-present",
      category: "Personal information",
      severity: "caution",
      title: "A phone number appears in the message",
      explanation:
        "Phone numbers are personal contact details. Once a message is sent, it can be screenshotted or forwarded.",
      advice:
        "Only share a phone number when you are comfortable doing so. If it was not meant to be included, remove it before sending.",
      evidence: ["[phone number]"],
    });
  }

  return findings;
}

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

function levelFromFindings(findings: Finding[]): RiskLevel {
  if (findings.length === 0) {
    return "LOW";
  }

  if (findings.some((finding) => finding.severity === "high")) {
    return "HIGH";
  }

  return "CAUTION";
}

function buildSummary(level: RiskLevel, findings: Finding[]): string {
  const seriousCount = findings.filter(
    (finding) => finding.severity === "high"
  ).length;

  if (level === "HIGH") {
    const countText =
      seriousCount === 1 ? "1 serious warning sign" : `${seriousCount} serious warning signs`;
    return `${countText} found. This message may be harmful or unsafe. Read the explanations below and consider the suggested next steps.`;
  }

  if (level === "CAUTION") {
    return `${findings.length} ${findings.length === 1 ? "concern deserves" : "concerns deserve"} a closer look. The message is not automatically dangerous, but some wording may hurt or pressure someone.`;
  }

  return "The offline rules did not match any known warning patterns. That does not prove the message is safe — read it again and trust your instincts.";
}

function buildTitle(level: RiskLevel, findings: Finding[]): string {
  if (level === "HIGH") {
    if (findings.some((finding) => finding.category === "Self-harm")) {
      return "This message needs urgent care";
    }
    return "This message has serious warning signs";
  }

  if (level === "CAUTION") {
    return "This message needs a closer look";
  }

  return "No known warning patterns found";
}

export function checkSafety(input: string): SafetyResult {
  const text = input.trim();
  const normalized = normalizeForMatching(text);
  const raw = text.toLowerCase();

  const ruleFindings = collectRuleFindings(raw, normalized);
  const dataFindings = collectPersonalDataFindings(text);

  const combined = [...ruleFindings, ...dataFindings];
  const deduped = Array.from(
    new Map(combined.map((finding) => [finding.id, finding])).values()
  ).sort((a, b) => {
    if (a.severity === b.severity) {
      return a.category.localeCompare(b.category);
    }
    return a.severity === "high" ? -1 : 1;
  });

  const findings = deduped.slice(0, 6);
  const level = levelFromFindings(findings);
  const categories = unique(findings.map((finding) => finding.category));
  const suggestionSource =
    findings.length > 0
      ? categories.flatMap((category) => CATEGORY_SUGGESTIONS[category])
      : [
          "Keep the message respectful and specific.",
          "If something still feels off, trust your instincts and talk it through with someone you trust.",
        ];

  const score = Math.min(
    100,
    findings.reduce(
      (total, finding) => total + (finding.severity === "high" ? 50 : 20),
      0
    )
  );

  return {
    level,
    score,
    title: buildTitle(level, findings),
    summary: buildSummary(level, findings),
    findings,
    suggestions: unique(suggestionSource).slice(0, 5),
    isSelfHarmRisk: findings.some(
      (finding) => finding.category === "Self-harm"
    ),
    disclaimer:
      "NEXUS uses an offline, rule-based checker. It can miss harmful messages and can flag harmless ones. It is not an AI detector, a therapist, or an emergency service. Trust your instincts and involve someone you trust.",
  };
}
