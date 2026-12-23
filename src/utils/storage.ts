import {
  Course,
  CourseStats,
  DifficultyLevel,
  GradeTrend,
  Review,
  StoredAccount,
  UserProfile,
} from '../types';
import { INITIAL_COURSES, INITIAL_REVIEWS } from '../data/mockData';

const KEYS = {
  COURSES: 'nu_ge_courses_v3',
  REVIEWS: 'nu_ge_reviews_v3',
  SESSION: 'nu_ge_session_v2',
  ACCOUNTS: 'nu_ge_accounts_v2',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors
  }
}

export function loadCourses(): Course[] {
  const stored = safeRead<Course[] | null>(KEYS.COURSES, null);
  if (stored && Array.isArray(stored) && stored.length > 0) return stored;
  safeWrite(KEYS.COURSES, INITIAL_COURSES);
  return INITIAL_COURSES;
}

export function saveCourses(courses: Course[]): void {
  safeWrite(KEYS.COURSES, courses);
}

export function loadReviews(): Review[] {
  const stored = safeRead<Review[] | null>(KEYS.REVIEWS, null);
  if (stored && Array.isArray(stored) && stored.length > 0) return stored;
  safeWrite(KEYS.REVIEWS, INITIAL_REVIEWS);
  return INITIAL_REVIEWS;
}

export function saveReviews(reviews: Review[]): void {
  safeWrite(KEYS.REVIEWS, reviews);
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface SessionEnvelope {
  user: UserProfile;
  expiresAt: number;
}

export function loadSession(): UserProfile | null {
  const stored = safeRead<SessionEnvelope | UserProfile | null>(KEYS.SESSION, null);
  if (!stored) return null;
  if ('user' in stored && 'expiresAt' in stored) {
    if (Date.now() > stored.expiresAt) {
      saveSession(null);
      return null;
    }
    return stored.user;
  }
  // Legacy session without expiry — upgrade cleanly
  saveSession(stored);
  return stored;
}

export function saveSession(user: UserProfile | null): void {
  if (!user) {
    try {
      localStorage.removeItem(KEYS.SESSION);
    } catch {
      // Ignore
    }
    return;
  }
  const envelope: SessionEnvelope = {
    user,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  safeWrite(KEYS.SESSION, envelope);
}

export function loadAccounts(): StoredAccount[] {
  return safeRead<StoredAccount[]>(KEYS.ACCOUNTS, []);
}

export function saveAccounts(accounts: StoredAccount[]): void {
  safeWrite(KEYS.ACCOUNTS, accounts);
}

const DIFFICULTY_WEIGHT: Record<DifficultyLevel, number> = {
  ง่าย: 1,
  ปานกลาง: 2,
  ยาก: 3,
};

const GRADE_SCORE: Record<string, number> = {
  A: 4.0,
  'เกรดดีมาก': 4.0,
  'S (ผ่าน)': 3.7,
  'B+': 3.5,
  B: 3.0,
  'เกรดกลางๆ': 3.0,
  'C+': 2.5,
  C: 2.0,
  'D+': 1.5,
  D: 1.0,
  'ค่อนข้างโหด': 1.5,
};

const GRADE_DISPLAY_ORDER = ['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'S (ผ่าน)', 'เกรดดีมาก', 'เกรดกลางๆ', 'ค่อนข้างโหด'];

export function computeCourseStats(course: Course, allReviews: Review[]): CourseStats {
  const reviews = allReviews.filter((r) => r.courseId === course.id);
  const reviewCount = reviews.length;

  const ratingDistribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const difficultyDistribution: Record<DifficultyLevel, number> = {
    ง่าย: 0,
    ปานกลาง: 0,
    ยาก: 0,
  };
  const gradeCounts: Record<string, number> = {};

  if (reviewCount === 0) {
    return {
      avgRating: 0,
      reviewCount: 0,
      commentCount: 0,
      difficultyLabel: 'ปานกลาง',
      difficultyScore: 0,
      gradeTrend: course.defaultGradeTrend ?? 'เกรดกลางๆ',
      commonGrade: '-',
      gradeACount: 0,
      gradedCount: 0,
      percentA: 0,
      ratingDistribution,
      difficultyDistribution,
      gradeDistribution: [],
      totalHelpful: 0,
    };
  }

  let ratingSum = 0;
  let difficultySum = 0;
  let gradeSum = 0;
  let gradedCount = 0;
  let gradeACount = 0;
  let commentCount = 0;
  let totalHelpful = 0;

  for (const rev of reviews) {
    ratingSum += rev.rating;
    ratingDistribution[rev.rating] = (ratingDistribution[rev.rating] || 0) + 1;
    difficultySum += DIFFICULTY_WEIGHT[rev.difficulty];
    difficultyDistribution[rev.difficulty] = (difficultyDistribution[rev.difficulty] || 0) + 1;
    totalHelpful += rev.helpfulCount;

    const hasText = rev.isFormImport
      ? Boolean(rev.rawComment && rev.rawComment.trim())
      : Boolean(rev.contentAndWorkload.trim() || rev.gradingAndExam.trim());
    if (hasText) commentCount += 1;

    if (rev.grade !== 'ไม่ระบุเกรด') {
      const score = GRADE_SCORE[rev.grade];
      if (score !== undefined) {
        gradeSum += score;
        gradedCount += 1;
        if (rev.grade === 'A' || rev.grade === 'เกรดดีมาก') {
          gradeACount += 1;
        }
      }
      gradeCounts[rev.grade] = (gradeCounts[rev.grade] || 0) + 1;
    }
  }

  const avgRating = Number((ratingSum / reviewCount).toFixed(1));
  const difficultyScore = difficultySum / reviewCount;

  let difficultyLabel: DifficultyLevel = 'ปานกลาง';
  if (difficultyScore < 1.55) {
    difficultyLabel = 'ง่าย';
  } else if (difficultyScore >= 2.35) {
    difficultyLabel = 'ยาก';
  }

  const percentA = gradedCount > 0 ? Math.round((gradeACount / gradedCount) * 100) : 0;
  const avgGrade = gradedCount > 0 ? gradeSum / gradedCount : 3.0;
  let gradeTrend: GradeTrend = 'เกรดกลางๆ';
  if (gradedCount > 0 && (percentA >= 55 || avgGrade >= 3.65)) {
    gradeTrend = 'เกรด A เยอะ';
  } else if (avgGrade >= 3.15) {
    gradeTrend = 'ตัดอิงเกณฑ์';
  } else if (avgGrade < 2.55) {
    gradeTrend = 'ค่อนข้างโหด';
  } else {
    gradeTrend = 'เกรดกลางๆ';
  }

  const gradeDistribution = Object.entries(gradeCounts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return GRADE_DISPLAY_ORDER.indexOf(a.label) - GRADE_DISPLAY_ORDER.indexOf(b.label);
    });

  const commonGrade = gradeDistribution[0]?.label ?? '-';

  return {
    avgRating,
    reviewCount,
    commentCount,
    difficultyLabel,
    difficultyScore,
    gradeTrend,
    commonGrade,
    gradeACount,
    gradedCount,
    percentA,
    ratingDistribution,
    difficultyDistribution,
    gradeDistribution,
    totalHelpful,
  };
}

export function getDifficultyBadgeStyle(level: DifficultyLevel): {
  bg: string;
  text: string;
  dot: string;
} {
  if (level === 'ง่าย') {
    return {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      dot: 'bg-emerald-500',
    };
  }
  if (level === 'ยาก') {
    return {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      dot: 'bg-rose-500',
    };
  }
  return {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
  };
}

export function getGradeTrendStyle(trend: GradeTrend): string {
  switch (trend) {
    case 'เกรด A เยอะ':
      return 'text-emerald-700';
    case 'ค่อนข้างโหด':
      return 'text-rose-700';
    case 'ตัดอิงเกณฑ์':
      return 'text-gray-700';
    default:
      return 'text-amber-700';
  }
}

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'น';
  return cleaned.charAt(0).toUpperCase();
}
