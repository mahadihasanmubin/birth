export interface BirthdayDetails {
  fullName: string;
  shortName: string;
  birthYear: number;
  birthMonth: number; // 0-indexed (11 = December)
  birthDay: number;
  birthDateFormatted: string;
  photoUrl: string;
  greetingLine: string;
  paragraphs: string[];
  signatureLead: string;
  signatureName: string;
}

export const BIRTHDAY_DETAILS: BirthdayDetails = {
  fullName: 'Taslima Sarkar Tithi',
  shortName: 'Tithi',
  birthYear: 2007,
  birthMonth: 11, // December
  birthDay: 31,
  birthDateFormatted: '31 December 2007',
  photoUrl: './assets/aistudio/image_4ac5f6906a9a_6ecf352d.webp',
  greetingLine: 'Happy Birthday! Tithi.',
  paragraphs: [
    'May your life be as gentle as an autumn sky and as beautiful as the first bloom of spring. May every sunrise bring you a little more hope, and every sunset leave behind a moment worth remembering.',
    'May your smile never fade, may your heart always hold the warmth of kindness, and may life treat you with all the tenderness you deserve.',
    'May the world always be as beautiful to you as you make it for others. 🌸',
  ],
  signatureLead: 'With warmest wishes,',
  signatureName: 'From someone who wishes you well, from a little distance. 🌸',
};

export function getOrdinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export interface MilestoneInfo {
  age: number;
  ordinal: string;
  celebrationYear: number;
  celebrationDateLabel: string;
  isToday: boolean;
  daysUntil: number;
}

export function getBirthdayMilestone(now: Date = new Date()): MilestoneInfo {
  const currentYear = now.getFullYear();
  const thisYearBirthday = new Date(
    currentYear,
    BIRTHDAY_DETAILS.birthMonth,
    BIRTHDAY_DETAILS.birthDay
  );
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const isToday =
    now.getMonth() === BIRTHDAY_DETAILS.birthMonth &&
    now.getDate() === BIRTHDAY_DETAILS.birthDay;

  const celebrationYear =
    todayMidnight <= thisYearBirthday ? currentYear : currentYear + 1;
  const age = Math.max(1, celebrationYear - BIRTHDAY_DETAILS.birthYear);
  const targetDate = new Date(
    celebrationYear,
    BIRTHDAY_DETAILS.birthMonth,
    BIRTHDAY_DETAILS.birthDay
  );
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysUntil = Math.max(
    0,
    Math.round((targetDate.getTime() - todayMidnight.getTime()) / msPerDay)
  );

  return {
    age,
    ordinal: getOrdinalSuffix(age),
    celebrationYear,
    celebrationDateLabel: `31 December ${celebrationYear}`,
    isToday,
    daysUntil,
  };
}
