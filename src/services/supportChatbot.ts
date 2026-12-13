import type { ChatbotConfig } from './storage';

export type SupportActionHint = 'breathing' | 'trusted' | 'check' | null;

export interface SupportBotReply {
  text: string;
  mode: 'offline' | 'ai';
  suggestedAction: SupportActionHint;
  errorNote?: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

const SYSTEM_PROMPT = `You are NEXUS Support, a calm, empathetic, offline-first digital safety and emotional support companion inside the SparkX app.
Keep responses concise (2-4 sentences), warm, practical, and non-judgmental.
Never claim to have contacted emergency services or another person on the user's behalf.
If someone expresses self-harm or immediate danger, gently encourage contacting a trusted person or a free crisis helpline (like 988 in the US/Canada or local emergency services).`;

export function generateOfflineBotReply(
  userMessage: string,
  turnCount: number
): SupportBotReply {
  const lower = userMessage.toLowerCase().trim();

  if (
    /\b(hurt myself|kill myself|want to die|suicid|end it all|end my life|no reason to live)\b/i.test(
      lower
    )
  ) {
    return {
      text: "I'm really glad you spoke up. You don't have to carry this alone — please reach out to someone you trust right now, or call/text 988 (US & Canada) or your local emergency number for free, confidential support.",
      mode: 'offline',
      suggestedAction: 'trusted',
    };
  }

  if (/\b(panic|anxious|anxiety|stress|overwhelmed|heart racing|scared|nervous|breathe)\b/i.test(lower)) {
    return {
      text: "When everything feels loud, slowing your breath helps your nervous system settle. Try 3 slow rounds of the Breathing Exercise below — inhale 4s, hold 4s, exhale 6s.",
      mode: 'offline',
      suggestedAction: 'breathing',
    };
  }

  if (/\b(bully|harass|mean|fight|arguing|angry|yelled|threat|toxic|gaslight)\b/i.test(lower)) {
    return {
      text: "Dealing with harsh or manipulative messages is exhausting. You don't owe anyone an instant reply — you can paste the message into Check to inspect red flags, or talk it over with someone you trust.",
      mode: 'offline',
      suggestedAction: 'check',
    };
  }

  if (/\b(scam|phish|otp|hacked|link|bank|password|money|fraud)\b/i.test(lower)) {
    return {
      text: "Good instinct pausing to check. Never share one-time codes, PINs, or passwords — paste the message into the Check tab to review urgency and phishing signs, and verify directly through official apps.",
      mode: 'offline',
      suggestedAction: 'check',
    };
  }

  if (/\b(lonely|sad|alone|nobody|cry|upset|hurt|down)\b/i.test(lower)) {
    return {
      text: "I'm sorry things feel heavy right now. Reaching out to just one safe person can ease the weight — tap 'Talk To Someone I Trust' below to prepare a gentle message or call.",
      mode: 'offline',
      suggestedAction: 'trusted',
    };
  }

  if (/\b(hi|hello|hey|help|what can you do)\b/i.test(lower)) {
    return {
      text: "Hi, I'm NEXUS. Tell me what's on your mind — whether you got a stressful message, feel overwhelmed, or need help setting a calm boundary. Your messages stay private and are never saved.",
      mode: 'offline',
      suggestedAction: null,
    };
  }

  const fallbackResponses: SupportBotReply[] = [
    {
      text: "Thank you for sharing that. Take one slow breath before deciding your next move — would you like to run a quick Breathing Exercise or message someone you trust?",
      mode: 'offline',
      suggestedAction: 'breathing',
    },
    {
      text: "It makes sense to pause and think through situations like this. If there's a specific text you're unsure about, Check and Rewrite can help you spot pressure and respond calmly.",
      mode: 'offline',
      suggestedAction: 'check',
    },
    {
      text: "You're in control of your pace here. If you'd like a second perspective from someone in your corner, you can use 'Talk To Someone I Trust' anytime.",
      mode: 'offline',
      suggestedAction: 'trusted',
    },
  ];

  return fallbackResponses[turnCount % fallbackResponses.length];
}

export async function getSupportBotReply(
  userMessage: string,
  history: ChatTurn[],
  config: ChatbotConfig,
  isOnline: boolean
): Promise<SupportBotReply> {
  const offlineReply = generateOfflineBotReply(userMessage, history.length);
  const apiKey = config.apiKey.trim();

  if (!apiKey || config.provider === 'offline') {
    return offlineReply;
  }

  if (!isOnline) {
    return {
      ...offlineReply,
      errorNote: 'You are offline — responded using the built-in offline companion.',
    };
  }

  try {
    if (config.provider === 'gemini') {
      const contents = [
        ...history.slice(-6).map((turn) => ({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.text }],
        })),
        { role: 'user', parts: [{ text: userMessage }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Gemini API error (${res.status})`);
      }

      const data = await res.json();
      const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!replyText) {
        throw new Error('Empty AI response');
      }

      return {
        text: replyText,
        mode: 'ai',
        suggestedAction: offlineReply.suggestedAction,
      };
    }

    if (config.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: config.openaiModel || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history.slice(-6).map((turn) => ({
              role: turn.role,
              content: turn.text,
            })),
            { role: 'user', content: userMessage },
          ],
          max_tokens: 220,
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI API error (${res.status})`);
      }

      const data = await res.json();
      const replyText = data?.choices?.[0]?.message?.content?.trim();
      if (!replyText) {
        throw new Error('Empty AI response');
      }

      return {
        text: replyText,
        mode: 'ai',
        suggestedAction: offlineReply.suggestedAction,
      };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Request failed';
    return {
      ...offlineReply,
      errorNote: `AI key error (${msg}) — used offline companion instead.`,
    };
  }

  return offlineReply;
}
