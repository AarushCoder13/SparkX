import type { ChatbotConfig } from './storage';

export interface RewriteOption {
  id: 'calm' | 'empathetic' | 'boundary';
  toneLabel: string;
  text: string;
}

export interface RewriteResult {
  original: string;
  options: RewriteOption[];
  changesSummary: string;
  mode: 'offline' | 'ai';
  fallbackNote?: string;
}

const PHRASE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bfuck you\b/gi, 'I am really upset right now'],
  [/\bshut up\b/gi, 'please give me a moment to think'],
  [/\bi hate you\b/gi, 'I am feeling very frustrated with how this went'],
  [/\byou'?re (an? )?(idiot|moron|stupid|dumb|loser|pathetic|useless|jerk)\b/gi, 'this feels really unfair'],
  [/\b(stupid|idiotic|dumb|pathetic|useless|bullshit|gadha|bewakoof|bakwas|pagal|murkh|faltu)\b/gi, 'unhelpful'],
  [/\bchup\b/gi, 'please give me a moment'],
  [/\b(fuck off|go away|get lost)\b/gi, 'I need some space right now'],
  [/\b(fucking|fuck|shit|damn|asshole|bitch|wtf)\b/gi, ''],
  [/\byou always\b/gi, 'it often feels like you'],
  [/\byou never\b/gi, 'it feels like it is hard for us to'],
  [/\bwhy don'?t you ever\b/gi, 'could we try to'],
  [/\bstop being so\b/gi, 'it feels overwhelming when things get'],
  [/\byou'?re (crazy|insane|overreacting|making things up)\b/gi, 'we seem to see this situation differently'],
  [/\bif you really cared\b/gi, 'it would mean a lot to me if'],
  [/\byou owe me\b/gi, 'I would appreciate your help with'],
  [/\bor else\b/gi, 'so we can keep things respectful'],
  [/\blast chance\b/gi, 'an important boundary for me'],
  [/\bwhat is wrong with you\b/gi, 'help me understand what happened here'],
  [/\bi don'?t care\b/gi, 'this does not feel right to me'],
];

function normalizeSentenceCase(input: string): string {
  let result = input
    .replace(/!{2,}/g, '.')
    .replace(/\?{2,}/g, '?')
    .replace(/\s+/g, ' ')
    .trim();

  // Capitalize sentence starts and standalone "i"
  result = result
    .replace(/\bi\b/g, 'I')
    .replace(/\bi'm\b/gi, "I'm")
    .replace(/\bi'll\b/gi, "I'll")
    .replace(/\bi've\b/gi, "I've")
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());

  if (result && !/[.!?]$/.test(result)) {
    result += '.';
  }
  return result;
}

function cleanCoreMeaning(raw: string): { cleaned: string; appliedChanges: string[] } {
  const appliedChanges: string[] = [];
  let text = raw.trim();

  // Normalize shouting uppercase BEFORE phrase replacement so partial caps never leak
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length >= 6) {
    const upperCount = letters.replace(/[^A-Z]/g, '').length;
    if (upperCount / letters.length > 0.55) {
      text = text.toLowerCase();
      appliedChanges.push('normalized uppercase shouting');
    }
  }

  if (/[!?]{2,}/.test(text)) {
    appliedChanges.push('softened intense punctuation');
  }

  let replacedPhrase = false;
  for (const [regex, replacement] of PHRASE_REPLACEMENTS) {
    if (regex.test(text)) {
      text = text.replace(regex, replacement);
      replacedPhrase = true;
    }
  }
  if (replacedPhrase) {
    appliedChanges.push('replaced harsh or blaming phrasing with neutral wording');
  }

  // Tidy punctuation artifacts left by removed profanity and calm down exclamation clusters
  text = text
    .replace(/!{2,}/g, '.')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/([,.!?]){2,}/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const cleaned = normalizeSentenceCase(text);
  return { cleaned: cleaned || 'I would like to talk about this calmly.', appliedChanges };
}

function stripTrailingPunctuation(text: string): string {
  return text.replace(/[.!?]+$/, '').trim();
}

function lowercaseInitialIfAppropriate(text: string): string {
  if (!text) return text;
  if (text.startsWith('I ') || text.startsWith("I'")) {
    return text;
  }
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function rewriteMessageOffline(rawText: string): RewriteResult {
  const trimmed = rawText.trim();
  const { cleaned, appliedChanges } = cleanCoreMeaning(trimmed);
  const baseBody = stripTrailingPunctuation(cleaned);
  const isQuestion = /\?$/.test(trimmed);

  // 1. Calm & Direct
  let calmText = cleaned;
  if (!/^(please|hi|hey|hello|thank|i\b)/i.test(calmText) && !isQuestion) {
    calmText = `${baseBody}. Let's handle this calmly.`;
  }

  // 2. Empathetic & Constructive
  let empatheticText: string;
  if (isQuestion) {
    empatheticText = `I'd really appreciate your perspective: ${lowercaseInitialIfAppropriate(baseBody)}?`;
  } else if (/^I\b/.test(baseBody)) {
    empatheticText = `${baseBody}, and I want to work through this together respectfully.`;
  } else {
    empatheticText = `I want to share how I'm seeing this: ${lowercaseInitialIfAppropriate(baseBody)}. Can we talk it through?`;
  }

  // 3. Clear Boundary
  let boundaryText: string;
  if (isQuestion) {
    boundaryText = `To keep communication clear for me, ${lowercaseInitialIfAppropriate(baseBody)}?`;
  } else {
    boundaryText = `${baseBody}. This is important to me, so let's keep our conversation respectful.`;
  }

  const changesSummary =
    appliedChanges.length > 0
      ? `Updated your wording: ${appliedChanges.join(', ')}, while preserving your core point.`
      : 'Your original phrasing is already steady — here are 3 clearer variations you can copy.';

  return {
    original: trimmed,
    options: [
      { id: 'calm', toneLabel: 'Calm & Direct', text: calmText },
      { id: 'empathetic', toneLabel: 'Empathetic & Open', text: empatheticText },
      { id: 'boundary', toneLabel: 'Clear Boundary', text: boundaryText },
    ],
    changesSummary,
    mode: 'offline',
  };
}

export async function rewriteMessage(
  rawText: string,
  config?: ChatbotConfig,
  isOnline?: boolean
): Promise<RewriteResult> {
  const offlineResult = rewriteMessageOffline(rawText);
  const apiKey = config?.apiKey?.trim();

  if (!apiKey || config?.provider === 'offline') {
    return offlineResult;
  }

  if (isOnline === false) {
    return {
      ...offlineResult,
      fallbackNote: 'You are offline — generated rewrites locally.',
    };
  }

  const prompt = `Rewrite the user's message into 3 natural, respectful alternatives that preserve the exact original meaning without insults, manipulation, threats, or shouting.
Return strict JSON with keys:
- "calm": calm, direct, clear rewrite
- "empathetic": warm, collaborative, "I"-focused rewrite
- "boundary": firm, respectful boundary-setting rewrite
- "summary": 1 concise sentence describing what changed

Message: "${rawText.trim()}"`;

  const parseRewriteJson = (rawJson: string): RewriteResult | null => {
    const parsed = JSON.parse(rawJson);
    if (parsed?.calm && parsed?.empathetic && parsed?.boundary) {
      return {
        original: rawText.trim(),
        options: [
          { id: 'calm', toneLabel: 'Calm & Direct', text: String(parsed.calm) },
          { id: 'empathetic', toneLabel: 'Empathetic & Open', text: String(parsed.empathetic) },
          { id: 'boundary', toneLabel: 'Clear Boundary', text: String(parsed.boundary) },
        ],
        changesSummary: String(parsed.summary || offlineResult.changesSummary),
        mode: 'ai',
      };
    }
    return null;
  };

  try {
    if (config?.provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Gemini API error (${res.status})`);
      }
      const data = await res.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawJson) {
        const aiResult = parseRewriteJson(rawJson);
        if (aiResult) return aiResult;
      }
    }

    if (config?.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: config.openaiModel || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You rewrite tense or unclear messages into respectful, meaning-preserving alternatives. Respond ONLY with valid JSON.',
            },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 350,
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI API error (${res.status})`);
      }
      const data = await res.json();
      const rawJson = data?.choices?.[0]?.message?.content;
      if (rawJson) {
        const aiResult = parseRewriteJson(rawJson);
        if (aiResult) return aiResult;
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Request failed';
    return {
      ...offlineResult,
      fallbackNote: `AI rewrite unavailable (${msg}) — used offline rewrite engine instead.`,
    };
  }

  return offlineResult;
}
