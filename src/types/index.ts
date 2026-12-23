export type CourseCategory =
  | 'GE วิทยาศาสตร์และสิ่งแวดล้อม'
  | 'GE เทคโนโลยีและดิจิทัล'
  | 'GE คณิตศาสตร์และสถิติ'
  | 'GE สุขภาพและชีวิตประจำวัน';

export type FilterCategory = 'ทั้งหมด' | CourseCategory;

export type DifficultyLevel = 'ง่าย' | 'ปานกลาง' | 'ยาก';

export type GradeOption =
  | 'A'
  | 'B+'
  | 'B'
  | 'C+'
  | 'C'
  | 'D+'
  | 'D'
  | 'S (ผ่าน)'
  | 'เกรดดีมาก'
  | 'เกรดกลางๆ'
  | 'ค่อนข้างโหด'
  | 'ไม่ระบุเกรด';

export type GradeTrend =
  | 'เกรด A เยอะ'
  | 'ตัดอิงเกณฑ์'
  | 'เกรดกลางๆ'
  | 'ค่อนข้างโหด';

export type SortOption = 'popular' | 'highest' | 'mostReviews' | 'easiest';

export type ReviewSortOption = 'newest' | 'helpful' | 'highest';

export interface UserProfile {
  id: string;
  name: string;
  studentId: string;
  email: string;
  faculty: string;
  isDemo?: boolean;
}

export interface StoredAccount extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
}

export interface Course {
  id: string;
  code: string;
  legacyCodes?: string[];
  nameTh: string;
  nameEn: string;
  category: CourseCategory;
  faculty: string;
  credits: number;
  description: string;
  defaultGradeTrend?: GradeTrend;
  createdAt: string;
}

export interface Review {
  id: string;
  courseId: string;
  originalCode?: string;
  authorId: string;
  authorName: string;
  authorFaculty: string;
  isAnonymous: boolean;
  rating: number;
  difficulty: DifficultyLevel;
  rawDifficulty?: string;
  grade: GradeOption;
  semester: string;
  submittedDateLabel?: string;
  isFormImport?: boolean;
  rawComment?: string;
  contentAndWorkload: string;
  gradingAndExam: string;
  tips: string;
  helpfulCount: number;
  upvotedBy: string[];
  createdAt: string;
}

export interface CourseStats {
  avgRating: number;
  reviewCount: number;
  commentCount: number;
  difficultyLabel: DifficultyLevel;
  difficultyScore: number;
  gradeTrend: GradeTrend;
  commonGrade: string;
  gradeACount: number;
  gradedCount: number;
  percentA: number;
  ratingDistribution: Record<number, number>;
  difficultyDistribution: Record<DifficultyLevel, number>;
  gradeDistribution: { label: string; count: number }[];
  totalHelpful: number;
}
