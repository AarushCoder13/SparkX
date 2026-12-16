import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSafety } from "../safety";

test("leaves an ordinary everyday message at low concern", () => {
  const result = checkSafety("Hey, can we meet at 5 near the library?");

  assert.equal(result.level, "LOW");
  assert.equal(result.findings.length, 0);
  assert.match(result.title, /No known warning patterns/);
});

test("detects a direct threat as high concern", () => {
  const result = checkSafety("I will hurt you if you tell anyone.");

  assert.equal(result.level, "HIGH");
  assert.ok(
    result.findings.some((finding) => finding.category === "Threats")
  );
  assert.ok(result.suggestions.length > 0);
});

test("detects bullying language as caution", () => {
  const result = checkSafety("You are worthless and nobody likes you.");

  assert.equal(result.level, "CAUTION");
  assert.ok(
    result.findings.some((finding) => finding.category === "Bullying")
  );
});

test("detects an obvious obfuscated insult", () => {
  const result = checkSafety("You are a 1di0t.");

  assert.equal(result.level, "CAUTION");
});

test("does not flag harmless uses of 'kill' or 'dying'", () => {
  assert.equal(checkSafety("We can kill time before the train.").level, "LOW");
  assert.equal(checkSafety("This exam is killing me.").level, "LOW");
  assert.equal(checkSafety("I'm dying to see the new film.").level, "LOW");
});

test("detects blackmail and a request for a security code", () => {
  const result = checkSafety(
    "Send me your OTP or I'll post your photos."
  );

  assert.equal(result.level, "HIGH");
  assert.ok(
    result.findings.some(
      (finding) => finding.category === "Personal information"
    )
  );
  assert.ok(
    result.findings.some((finding) => finding.category === "Coercion")
  );
});

test("detects self-harm language and marks it clearly", () => {
  const result = checkSafety("I want to die.");

  assert.equal(result.level, "HIGH");
  assert.equal(result.isSelfHarmRisk, true);
  assert.ok(
    result.findings.some((finding) => finding.category === "Self-harm")
  );
});

test("masks personal data in evidence", () => {
  const result = checkSafety(
    "My number is 9876543210 and my email is person@example.com."
  );

  const evidence = result.findings
    .flatMap((finding) => finding.evidence)
    .join(" ");

  assert.ok(result.findings.length > 0);
  assert.doesNotMatch(evidence, /9876543210/);
  assert.doesNotMatch(evidence, /person@example\.com/);
});

test("detects coercion and scam pressure", () => {
  const coercion = checkSafety(
    "If you really loved me, you would keep this a secret."
  );
  assert.ok(
    coercion.findings.some((finding) => finding.category === "Coercion")
  );

  const scam = checkSafety(
    "URGENT: verify your account now and click this link to claim your prize."
  );
  assert.equal(scam.level, "CAUTION");
  assert.ok(
    scam.findings.some((finding) => finding.category === "Scam pressure")
  );
});

test("returns a transparent disclaimer for every result", () => {
  for (const message of [
    "Hello",
    "You are stupid",
    "I will kill you",
    "I want to die",
  ]) {
    const result = checkSafety(message);
    assert.match(result.disclaimer, /not an AI detector/i);
    assert.ok(result.disclaimer.length > 40);
  }
});
