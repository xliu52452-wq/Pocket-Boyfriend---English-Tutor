
export enum ViewType {
  HOME = 'HOME',
  EMERGENCY = 'EMERGENCY',
  REHEARSAL = 'REHEARSAL',
  COMFORT = 'COMFORT',
  DAILY = 'DAILY'
}

export interface EmergencyPhrase {
  icon: string;
  label: string;
  english: string;
  pronunciation: string;
}

export interface RehearsalScenario {
  id: string;
  title: string;
  emoji: string;
  context: string;
}

export interface LessonPhrase {
  en: string;
  zh: string;
  pron: string;
}

export interface DailyLesson {
  theme: string;
  scenario: string;
  phrases: LessonPhrase[];
  culturalTip: string;
  test: {
    question: string;
    hint: string;
    targetKeyword: string;
    cheerReply: string;
    comfortReply: string;
  };
}

export interface MoodResponse {
  emoji: string;
  label: string;
  reply: string;
}
