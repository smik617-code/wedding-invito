import test from 'node:test';
import assert from 'node:assert/strict';
import {
 components,
 order,
 titles,
 labels,
 defaultState,
 normalizeState,
 moveUnpinned,
 QUIZ_MAX_ITEMS,
 QUIZ_MIN_OPTIONS,
 QUIZ_MAX_OPTIONS,
 DEFAULT_QUIZ_RESULTS,
 cleanQuizItems,
 cleanQuizResults,
 playableQuizItems,
 moveQuizItem,
 quizResultTier,
 quizResultMessage,
 gradeQuiz,
} from '../public/model.js';
import { guestView } from '../src/api.js';

test('quiz section is registered in components, order, titles, and labels', () => {
 const entry = components.find(([k]) => k === 'quiz');
 assert.ok(entry, 'quiz should be in components');
 assert.equal(entry[1], 'Quiz Show');
 assert.equal(entry[2], '퀴즈쇼');
 assert.ok(order.includes('quiz'));
 assert.equal(titles.quiz, 'Quiz Show');
 assert.equal(labels.quiz, '퀴즈쇼');
 const def = defaultState();
 assert.ok(def.hidden.includes('quiz'), 'quiz starts hidden by default');
 assert.deepEqual(def.quiz, []);
 assert.deepEqual(def.quizResults, { high: '', mid: '', low: '' });
});

test('backward compatibility: legacy cards without quiz in order automatically hide quiz', () => {
 // 1) Legacy card with explicit order lacking 'quiz' and hidden lacking 'quiz'
 const legacyWithOrder = normalizeState({
  groom: '민수',
  bride: '지영',
  date: '2027-04-17',
  order: ['cover', 'invitation', 'parents', 'day', 'gallery', 'location', 'ending'],
  hidden: ['film'],
 });
 assert.ok(legacyWithOrder.order.includes('quiz'), 'quiz is added to order for editor');
 assert.ok(legacyWithOrder.hidden.includes('quiz'), 'quiz is automatically hidden for legacy card');
 assert.deepEqual(legacyWithOrder.quiz, []);
 assert.deepEqual(legacyWithOrder.quizResults, { high: '', mid: '', low: '' });

 // 2) Legacy minimal card without order or hidden
 const legacyMinimal = normalizeState({ groom: '민수', bride: '지영', date: '2027-04-17' });
 assert.ok(legacyMinimal.order.includes('quiz'));
 assert.ok(legacyMinimal.hidden.includes('quiz'));

 // 3) Legacy card with hidden=[] and no order
 const legacyHiddenEmpty = normalizeState({ groom: '민수', bride: '지영', date: '2027-04-17', hidden: [] });
 assert.ok(legacyHiddenEmpty.order.includes('quiz'));
 assert.ok(legacyHiddenEmpty.hidden.includes('quiz'));
});

test('cards that explicitly include quiz in order and omit it from hidden keep quiz visible and support reorder/pin', () => {
 const active = normalizeState({
  groom: '민수',
  bride: '지영',
  date: '2027-04-17',
  order: ['cover', 'invitation', 'quiz', 'ending'],
  hidden: ['film'],
  pinned: ['cover', 'quiz'],
  quiz: [
   { question: '처음 만난 곳은?', options: ['서울', '부산'], answer: 1 },
  ],
 });
 assert.equal(active.hidden.includes('quiz'), false);
 assert.ok(active.pinned.includes('quiz'));
 assert.equal(active.quiz.length, 1);
 assert.equal(active.quiz[0].answer, 1);

 // Unpinned quiz can be reordered around other sections
 const reordered = moveUnpinned(['cover', 'invitation', 'day', 'quiz', 'ending'], ['cover'], 'quiz', 'invitation');
 assert.deepEqual(reordered, ['cover', 'quiz', 'invitation', 'day', 'ending']);

 // Pinned quiz stays fixed when trying to move it
 const pinnedStay = moveUnpinned(['cover', 'invitation', 'quiz', 'ending'], ['cover', 'quiz'], 'quiz', 'invitation');
 assert.deepEqual(pinnedStay, ['cover', 'invitation', 'quiz', 'ending']);
});

test('cleanQuizItems sanitizes types, option counts (2~4), answer bounds, lengths, and max count', () => {
 assert.deepEqual(cleanQuizItems(null), []);
 assert.deepEqual(cleanQuizItems('bad'), []);

 const raw = [
  null,
  'invalid',
  ['array'],
  {
   question: '  첫 만남은?\n줄바꿈  ',
   options: ['하나'], // < 2 -> padded to 2
   answer: 99, // clamped to 1
   explanation: '설명\r\n두 줄',
  },
  {
   question: 'a'.repeat(200),
   options: ['1', '2', '3', '4', '5', '6'], // > 4 -> sliced to 4
   answer: -5, // clamped to 0
   explanation: 'b'.repeat(250),
  },
  {
   question: '보기 선택',
   options: ['봄', '여름', '가을'],
   answer: '2',
  },
 ];
 const cleaned = cleanQuizItems(raw);
 assert.equal(cleaned.length, 3);

 assert.equal(cleaned[0].question, '  첫 만남은? 줄바꿈  ');
 assert.deepEqual(cleaned[0].options, ['하나', '']);
 assert.equal(cleaned[0].answer, 1);
 assert.equal(cleaned[0].explanation, '설명\n두 줄');

 assert.equal(cleaned[1].question.length, 120);
 assert.equal(cleaned[1].options.length, QUIZ_MAX_OPTIONS);
 assert.equal(cleaned[1].answer, 0);
 assert.equal(cleaned[1].explanation.length, 160);

 assert.equal(cleaned[2].options.length, 3);
 assert.equal(cleaned[2].answer, 2);

 // Max items cap
 const many = Array.from({ length: QUIZ_MAX_ITEMS + 5 }, (_, i) => ({
  question: `Q${i + 1}`,
  options: ['A', 'B'],
  answer: 0,
 }));
 assert.equal(cleanQuizItems(many).length, QUIZ_MAX_ITEMS);
 assert.equal(QUIZ_MIN_OPTIONS, 2);
});

test('cleanQuizResults sanitizes custom score messages and ignores invalid input', () => {
 assert.deepEqual(cleanQuizResults(null), { high: '', mid: '', low: '' });
 assert.deepEqual(cleanQuizResults(['bad']), { high: '', mid: '', low: '' });
 const res = cleanQuizResults({
  high: '만점 축하!\r\n고마워요',
  mid: 'x'.repeat(200),
  low: 123,
  extra: 'ignored',
 });
 assert.equal(res.high, '만점 축하!\n고마워요');
 assert.equal(res.mid.length, 160);
 assert.equal(res.low, '');
 assert.equal('extra' in res, false);
});

test('playableQuizItems filters incomplete questions and remaps answer index cleanly', () => {
 const raw = [
  { question: '   ', options: ['A', 'B'], answer: 0 }, // blank question -> skipped
  { question: '보기 하나뿐', options: ['하나', '  '], answer: 0 }, // <2 non-empty options -> skipped
  { question: '두 번째가 정답', options: ['', '서울', '', '부산'], answer: 3, explanation: '부산!' }, // kept: ['서울', '부산'], orig 3 -> index 1
  { question: '정답 보기가 비어 있으면 0으로', options: ['가', '', '나'], answer: 1 }, // orig 1 empty -> fallback 0
 ];
 const playable = playableQuizItems(raw);
 assert.equal(playable.length, 2);
 assert.equal(playable[0].question, '두 번째가 정답');
 assert.deepEqual(playable[0].options, ['서울', '부산']);
 assert.equal(playable[0].answer, 1);
 assert.equal(playable[0].explanation, '부산!');
 assert.equal(playable[0].type, '객관식');
 assert.equal(playable[1].question, '정답 보기가 비어 있으면 0으로');
 assert.deepEqual(playable[1].options, ['가', '나']);
 assert.equal(playable[1].answer, 0);
});

test('quiz show settings and new question fields stay backward compatible', async () => {
 const { applyQuizWinRules, quizDateNote, quizWinLimit } = await import('../public/model.js');
 const legacy = normalizeState({ groom: '민수', bride: '지영', date: '2027-03-27' });
 assert.equal(legacy.quizAlign, '가운데');
 assert.equal(legacy.quizRevealRank, true);
 assert.equal(legacy.quizRankTop, 3);
 assert.equal(legacy.quizBody, '');
 const cleaned = cleanQuizItems([{ question: '어디?', options: ['A', 'B'], answer: 1 }]);
 assert.equal(cleaned[0].type, '객관식');
 assert.equal(cleaned[0].winRule, '맞힌 사람 전원');
 assert.equal(cleaned[0].timeLimit, 0);
 const custom = normalizeState({
  groom: '민수', bride: '지영', date: '2027-03-27',
  quizAlign: '왼쪽', quizRevealRank: false, quizRankTop: 5, quizBody: '본문',
  quiz: [{ question: '신혼여행지는?', type: '주관식', answerText: '제주', winRule: '선착순 1명', timeLimit: 20, options: ['', ''], answer: 0 }],
 });
 assert.equal(custom.quizAlign, '왼쪽');
 assert.equal(custom.quizRevealRank, false);
 assert.equal(custom.quizRankTop, 5);
 assert.equal(custom.quiz[0].type, '주관식');
 assert.equal(custom.quiz[0].timeLimit, 20);
 assert.equal(quizWinLimit('선착순 1명'), 1);
 assert.equal(quizDateNote('2027-03-27'), '퀴즈쇼는 3월 27일 행사 당일에 열려요.');
 const ranked = applyQuizWinRules(
  [{ question: 'Q', options: ['A', 'B'], answer: 0, winRule: '선착순 1명' }],
  [
   { id: 1, name: '먼저', elapsed: 900, created: 1, details: [{ correct: true }] },
   { id: 2, name: '나중', elapsed: 400, created: 2, details: [{ correct: true }] },
  ]
 );
 assert.equal(ranked[0].name, '먼저');
 assert.equal(ranked[0].score, 1);
 assert.equal(ranked[1].score, 0);
});

test('moveQuizItem reorders questions immutably without dropping items', () => {
 const src = [{ question: 'Q1' }, { question: 'Q2' }, { question: 'Q3' }];
 const moved = moveQuizItem(src, 0, 2);
 assert.deepEqual(moved.map(x => x.question), ['Q2', 'Q3', 'Q1']);
 assert.deepEqual(src.map(x => x.question), ['Q1', 'Q2', 'Q3'], 'original unchanged');
 assert.equal(moveQuizItem(src, 1, 1), src);
 assert.equal(moveQuizItem(src, -1, 2), src);
});

test('scoring logic: quizResultTier, quizResultMessage, and gradeQuiz cover all score tiers and edge cases', () => {
 assert.equal(quizResultTier(5, 5), 'high');
 assert.equal(quizResultTier(4, 5), 'high'); // 80%
 assert.equal(quizResultTier(3, 5), 'mid');  // 60%
 assert.equal(quizResultTier(2, 5), 'mid');  // 40%
 assert.equal(quizResultTier(1, 5), 'low');  // 20%
 assert.equal(quizResultTier(0, 5), 'low');  // 0%
 assert.equal(quizResultTier(0, 0), 'low');

 const qs = [
  { question: 'Q1', options: ['A', 'B', 'C'], answer: 0 },
  { question: 'Q2', options: ['A', 'B'], answer: 1 },
  { question: 'Q3', options: ['A', 'B', 'C', 'D'], answer: 2 },
  { question: 'Q4', options: ['A', 'B'], answer: 0 },
  { question: 'Q5', options: ['A', 'B'], answer: 1 },
 ];

 // Perfect score (5/5 -> 100%, high)
 const perfect = gradeQuiz(qs, [0, 1, 2, 0, 1], {}, 'ko');
 assert.equal(perfect.score, 5);
 assert.equal(perfect.total, 5);
 assert.equal(perfect.percent, 100);
 assert.equal(perfect.tier, 'high');
 assert.equal(perfect.message, DEFAULT_QUIZ_RESULTS.ko.high);
 assert.ok(perfect.details.every(d => d.correct));

 // Mid score (2/5 -> 40%, mid) with custom message override
 const customMsgs = { high: '최고예요!', mid: '절반 가까이 맞혔어요!', low: '' };
 const mid = gradeQuiz(qs, [0, 1, 0, 1, 0], customMsgs, 'ko');
 assert.equal(mid.score, 2);
 assert.equal(mid.percent, 40);
 assert.equal(mid.tier, 'mid');
 assert.equal(mid.message, '절반 가까이 맞혔어요!');
 assert.deepEqual(mid.details.map(d => d.correct), [true, true, false, false, false]);

 // Low score (0/5 -> 0%, low) with unanswered / invalid selections and English fallback
 const low = gradeQuiz(qs, [null, undefined, 99, -1, 'bad'], customMsgs, 'en');
 assert.equal(low.score, 0);
 assert.equal(low.percent, 0);
 assert.equal(low.tier, 'low');
 assert.equal(low.message, DEFAULT_QUIZ_RESULTS.en.low);
 assert.deepEqual(low.details.map(d => d.selected), [-1, -1, -1, -1, -1]);

 // Empty quiz
 const empty = gradeQuiz([], [], {}, 'ko');
 assert.equal(empty.score, 0);
 assert.equal(empty.total, 0);
 assert.equal(empty.percent, 0);
 assert.equal(empty.tier, 'low');
 assert.equal(quizResultMessage(0, 0, {}, 'ko'), DEFAULT_QUIZ_RESULTS.ko.low);
});

test('server guestView strips quiz and quizResults when quiz section is hidden, and preserves them when visible', () => {
 const hiddenPayload = {
  groom: '민수',
  bride: '지영',
  date: '2027-04-17',
  hidden: ['quiz'],
  quiz: [{ question: '비밀 퀴즈', options: ['A', 'B'], answer: 0 }],
  quizResults: { high: '비밀 메시지', mid: '', low: '' },
 };
 const stripped = guestView(structuredClone(hiddenPayload));
 assert.equal('quiz' in stripped, false);
 assert.equal('quizResults' in stripped, false);

 const visiblePayload = {
  ...hiddenPayload,
  hidden: ['film'],
 };
 const kept = guestView(structuredClone(visiblePayload));
 assert.equal(kept.quiz.length, 1);
 assert.equal(kept.quiz[0].question, '비밀 퀴즈');
 assert.equal(kept.quizResults.high, '비밀 메시지');
});
