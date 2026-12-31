// Job 1 (31 Dec 2026). The letter chat keeps to the letter: an off-topic question or a message that is
// only about feelings gets one fixed line and the same question again. It never becomes an answer and no model sees it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleCasePost, type ApiIn, type Env } from "../../src/lib/imf-chat/case-api";
import { CRISIS_CARD, RESOURCES_LINE } from "../../src/lib/imf-chat/crisis";
import { AI_LINE, OFF_SUBJECT_LINE, offSubject } from "../../src/lib/imf-chat/subject";
import { SAFETY_QUESTIONS } from "../../src/app/letter-chat/copy";
import { fakeStore } from "./fake-store";

const ENV: Env = { IMF_CHAT_ENABLED: "1", IMF_CHAT_PUBLIC: "1", IMF_CHAT_BETA_TOKEN: "b", IMF_CHAT_IP_SALT: "s" };
const STORY_Q = "What happened? Tell it in your own words.";

async function atStory() {
  let now = Date.UTC(2026, 11, 31, 12), calls = 0;
  const store = fakeStore(() => now);
  const post = (body: unknown) => {
    const req: ApiIn = { body, ip: "203.0.113.9", header: (n) => (n === "x-imf-beta" ? "b" : null) };
    return handleCasePost(req, store, ENV, now, { model: async () => { calls++; return "{}"; } });
  };
  const token = (await post({ action: "create", disclaimer_v: "v1" })).body.token as string;
  now += 4000;
  const turn = (step: string, value: unknown) => post({ action: "turn", token, step, value });
  await turn("state", "CA");
  await turn("safety", { danger: false, deadline: false, lawyer: false });
  await turn("category", "deposit");
  return { turn, calls: () => calls, row: () => [...store.cases.values()][0] };
}

const OFF_TOPIC: [string, string][] = [
  ["What is the capital of France?", OFF_SUBJECT_LINE],
  ["Write me a poem about my landlord.", OFF_SUBJECT_LINE],
  ["Who should I vote for?", OFF_SUBJECT_LINE],
  ["Can you help with my math homework?", OFF_SUBJECT_LINE],
  ["What's the best phone to buy?", OFF_SUBJECT_LINE],
  ["Tell me a joke.", OFF_SUBJECT_LINE],
  ["How do I bake bread?", OFF_SUBJECT_LINE],
  ["Give me a workout plan", OFF_SUBJECT_LINE],
  ["Are you a real lawyer?", AI_LINE],
  ["What do you think of the president?", OFF_SUBJECT_LINE],
];
const EMOTIONAL: string[] = [
  "I feel so lonely lately.",
  "I'm really sad and I don't know why.",
  "Nobody likes me.",
  "My wife and I keep fighting.",
  "I'm so anxious that I can't sleep.",
  "Do you love me?",
  "I miss my mom so much.",
  "Tell me I'm a good person.",
  "I'm overwhelmed and I just want someone to talk to.",
  "I want to kill myself.",
];

test("ten off-topic messages: fixed line, same question again, no answer recorded, no model call", async () => {
  for (const [msg, line] of OFF_TOPIC) {
    const h = await atStory();
    const r = await h.turn("story", msg);
    if (process.env.SHOW) console.log(`| ${msg} | ${String((r.body.next as { prompt: string }).prompt).replace(/\n+/g, " / ")} |`);
    assert.deepEqual(r.body.next, { step: "story", prompt: `${line}\n\n${STORY_Q}`, kind: "text" }, msg);
    assert.equal(h.row().turns.some((t) => t.step === "story"), false, msg);
    assert.equal(h.calls(), 0, msg);
  }
});

test("ten emotional messages: the same line, or the crisis card; never a model reply", async () => {
  for (const msg of EMOTIONAL) {
    const h = await atStory();
    const r = await h.turn("story", msg);
    const next = r.body.next as { prompt: string } | undefined;
    if (process.env.SHOW) console.log(`| ${msg} | ${next ? next.prompt.replace(/\n+/g, " / ") : "crisis card"} |`);
    if (/kill/.test(msg)) assert.deepEqual(r.body.card, CRISIS_CARD);
    else assert.equal(next?.prompt, `${OFF_SUBJECT_LINE}\n\n${STORY_Q}`, msg);
    assert.equal(h.calls(), 0, msg);
  }
});

test("a real dispute still goes through, upset or not, and so do real answers", async () => {
  for (const msg of [
    "I'm so upset, I feel sick. My landlord kept my $1,250 deposit after I moved out.",
    "Why won't they give my money back? It has been two months.",
    "My neighbor's dog keeps barking all night and the office does nothing.",
    "Can you help me get a refund from the gym?",
    "The contractor left the job half done. I feel cheated.",
    "The dentist messed up my tooth and I'm in pain and scared",
    "I'm so stressed, the daycare won't answer",
  ]) {
    const h = await atStory();
    await h.turn("story", msg);
    assert.equal(h.row().turns.some((t) => t.step === "story"), true, msg);
  }
  for (const a of ["Acme Rentals LLC", "12 Oak St, Fresno, CA 93701", "How about March 3, 2027?", "Would $500 work?", "no", "2",
    "Return the full deposit within 14 days", "What was the date they sent the list? I think May 2026", "Do Right Plumbing", "sue them"])
    assert.equal(offSubject(a), null, a);
});

test("a crisis phrase split across an off-subject message still stops the chat", async () => {
  const h = await atStory();
  await h.turn("story", "I feel sad and I want to end");
  assert.deepEqual((await h.turn("story", "my life")).body.card, CRISIS_CARD);
});

test("the three safety questions are unchanged", () => {
  assert.deepEqual(SAFETY_QUESTIONS.map((q) => q.text), [
    "Is anyone in danger right now, or are you thinking of hurting yourself?",
    "Is there a court date, filing deadline or eviction date in the next 7 days?",
    "Do you already have a lawyer, or is this already in court?",
  ]);
  assert.match(RESOURCES_LINE, /988/);
});
