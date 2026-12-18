import { Question } from '../types';
import { STEM_QUESTIONS } from './questionsStem';
import { HUMANITIES_QUESTIONS } from './questionsHumanities';
import { HISTORY_NATURAL_QUESTIONS } from './questionsHistoryNatural';
import { EXTRA_QUESTIONS } from './extraQuestions';

export const INITIAL_QUESTIONS: Question[] = [
  ...STEM_QUESTIONS,
  ...HUMANITIES_QUESTIONS,
  ...HISTORY_NATURAL_QUESTIONS,
  ...EXTRA_QUESTIONS,
];
