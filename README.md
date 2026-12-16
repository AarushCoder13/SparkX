# SparkX (NEXUS) — KindSpace: Digital Safety & Emotional Wellbeing

Built for **Junior Category (Grades 6–8) — Theme J2: KindSpace (Generative AI)**.

## Core Features
- **Check**: Offline-first message & tone analyzer (`0–100` risk score, `0–14` visual meter, hostility/manipulation/scam/misinformation/distress detection in English & Hinglish/Hindi/Marathi, PII masking, and prompt-injection guard for optional AI mode).
- **Rewrite**: Generates 3 calm, meaning-preserving alternatives (**Calm & Direct**, **Empathetic & Open**, **Clear Boundary**) with verified safety badges and 1-tap copy.
- **Support**: Offline Companion chatbot (with optional Gemini/OpenAI API key), Mood Check-In, **4-4-6 / Box Breathing Exercise**, **5-4-3-2-1 Sensory Grounding**, and **Talk To Someone I Trust** with Indian (`1098`, `1930`, `14416`) & international (`988`, `741741`) helplines.
- **Learn**: 10-question interactive digital safety & empathy quiz with immediate explanations and offline best-score tracking.
- **Family Safety & GPS SOS (Supabase)**: Adult/Child accounts, unique `NX-XXXXXX` pairing IDs, Parent-approved Trusted Numbers (Child safe-contact mode), Video Approval Queue, and real GPS Emergency SOS.
- **Chrome Extension (`chrome-extension/`)**: Cross-site typing guard and video context pause/skip overlay for desktop browsers.

## Bill of Materials (BOM)
| Item | Purpose | Cost |
| :--- | :--- | :--- |
| Expo + React Native + TypeScript | Cross-platform Web & Android app | ₹0 (Open Source) |
| Supabase Free Tier (`eu-west-1`) | Auth, Family Linking, Trusted Contacts, SOS & Video Approvals | ₹0 |
| PWABuilder / EAS Build | Packaging Web/Android APK | ₹0 |
| Optional Gemini / OpenAI API Key | User-supplied optional AI enhancement | ₹0 (Offline default works without key) |
| **Total** | | **₹0 (Under ₹5,000 limit)** |

## Run Locally
```powershell
cd c:\Users\broth\Documents\SparkX
npx.cmd expo start
```
