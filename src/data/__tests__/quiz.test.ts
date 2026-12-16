import { test } from "node:test";
import assert from "node:assert/strict";
import { QUIZ_MODULES, countCorrect } from "../quiz";

test("provides a substantial, valid set of learning content", () => {
  assert.ok(QUIZ_MODULES.length >= 3);

  for (const module of QUIZ_MODULES) {
    assert.ok(module.title.length > 0);
    assert.ok(module.subtitle.length > 0);
    assert.ok(module.questions.length >= 5);

    for (const question of module.questions) {
      assert.ok(question.id.length > 0);
      assert.ok(question.prompt.length > 10);
      assert.ok(question.options.length >= 3);
      assert.ok(question.correctIndex >= 0);
      assert.ok(question.correctIndex < question.options.length);
      assert.ok(question.explanation.length > 30);
      assert.ok(question.takeaway.length > 5);
    }
  }
});

test("uses unique module and question ids", () => {
  const moduleIds = QUIZ_MODULES.map((module) => module.id);
  assert.equal(new Set(moduleIds).size, moduleIds.length);

  const questionIds = QUIZ_MODULES.flatMap((module) =>
    module.questions.map((question) => question.id)
  );
  assert.equal(new Set(questionIds).size, questionIds.length);
});

test("counts only answers that match the correct option", () => {
  const module = QUIZ_MODULES[0];
  const answers = module.questions.map((question, index) =>
    index === 0 ? question.correctIndex : null
  );

  assert.equal(countCorrect(module, answers), 1);

  const allCorrect = module.questions.map((question) => question.correctIndex);
  assert.equal(countCorrect(module, allCorrect), module.questions.length);

  const allWrong = module.questions.map(
    (question) => (question.correctIndex + 1) % question.options.length
  );
  assert.equal(countCorrect(module, allWrong), 0);
});
