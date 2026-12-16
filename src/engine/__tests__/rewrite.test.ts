import { test } from "node:test";
import assert from "node:assert/strict";
import { rewriteMessage } from "../rewrite";
import { checkSafety } from "../safety";

test("returns null for an empty message", () => {
  assert.equal(rewriteMessage(""), null);
  assert.equal(rewriteMessage("   \n  "), null);
});

test("rewrites a threat into three safer drafts", () => {
  const result = rewriteMessage("I will hurt you if you tell anyone.");

  assert.ok(result);
  assert.equal(result.originalRisk, "HIGH");
  assert.equal(result.suggestions.length, 3);

  for (const suggestion of result.suggestions) {
    assert.ok(suggestion.text.length > 0);
    assert.doesNotMatch(suggestion.text, /i will hurt you/i);
    assert.notEqual(checkSafety(suggestion.text).level, "HIGH");
  }
});

test("removes insults from every draft", () => {
  const result = rewriteMessage("You are worthless and nobody likes you.");

  assert.ok(result);
  for (const suggestion of result.suggestions) {
    assert.doesNotMatch(suggestion.text, /worthless/i);
    assert.notEqual(checkSafety(suggestion.text).level, "HIGH");
  }
});

test("removes security requests and blackmail", () => {
  const result = rewriteMessage(
    "Send me your OTP or I'll post your photos."
  );

  assert.ok(result);
  assert.equal(result.originalRisk, "HIGH");
  for (const suggestion of result.suggestions) {
    assert.doesNotMatch(suggestion.text, /\botp\b/i);
    assert.doesNotMatch(suggestion.text, /post your (?:photos?|pictures?)/i);
    assert.notEqual(checkSafety(suggestion.text).level, "HIGH");
  }
});

test("redacts a phone number from drafts", () => {
  const result = rewriteMessage("My number is 9876543210.");

  assert.ok(result);
  for (const suggestion of result.suggestions) {
    assert.doesNotMatch(suggestion.text, /9876543210/);
  }
});

test("keeps an ordinary message ordinary and offers three distinct drafts", () => {
  const result = rewriteMessage("hey, can we meet at 5?");

  assert.ok(result);
  assert.equal(result.originalRisk, "LOW");
  assert.equal(result.suggestions.length, 3);

  const texts = result.suggestions.map((suggestion) => suggestion.text);
  for (const text of texts) {
    assert.ok(text.length > 0);
    assert.equal(checkSafety(text).level, "LOW");
  }

  assert.ok(new Set(texts).size >= 2);
  assert.deepEqual(
    result.suggestions.map((suggestion) => suggestion.label),
    ["Clearer", "Warmer", "More concise"]
  );
});

test("uses support-focused drafts for self-harm language", () => {
  const result = rewriteMessage("I want to die.");

  assert.ok(result);
  assert.equal(result.originalRisk, "HIGH");
  assert.equal(result.suggestions.length, 3);

  for (const suggestion of result.suggestions) {
    assert.notEqual(checkSafety(suggestion.text).level, "HIGH");
    assert.match(
      `${suggestion.text} ${suggestion.note}`,
      /support|trusted adult|care|help/i
    );
  }
});

test("does not leave profanity or an insult in the clear draft", () => {
  const result = rewriteMessage("You are a fucking idiot.");

  assert.ok(result);
  const combined = result.suggestions.map((suggestion) => suggestion.text).join(" ");
  assert.doesNotMatch(combined, /fucking/i);
  assert.doesNotMatch(combined, /idiot/i);
});
