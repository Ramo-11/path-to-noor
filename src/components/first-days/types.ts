export interface FirstDaysLesson {
  id: string;
  title: string;
  minutes: number;
}

export type FirstDaysLessons = Record<string, FirstDaysLesson>;
