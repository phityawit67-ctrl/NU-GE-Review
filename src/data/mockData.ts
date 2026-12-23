import { CourseCategory } from '../types';
import { REAL_COURSES, REAL_REVIEWS } from './realReviewsData';

export const COURSE_CATEGORIES: CourseCategory[] = [
  'GE วิทยาศาสตร์และสิ่งแวดล้อม',
  'GE เทคโนโลยีและดิจิทัล',
  'GE คณิตศาสตร์และสถิติ',
  'GE สุขภาพและชีวิตประจำวัน',
];

export const FILTER_CATEGORIES = ['ทั้งหมด', ...COURSE_CATEGORIES] as const;

export const SEMESTER_OPTIONS = [
  '1/2569',
  '2/2568',
  '1/2568',
  '2/2567',
  '1/2567',
  '2/2566',
  'ฤดูร้อน/2568',
];

export const GRADE_OPTIONS = [
  'A',
  'B+',
  'B',
  'C+',
  'C',
  'D+',
  'D',
  'S (ผ่าน)',
  'เกรดดีมาก',
  'เกรดกลางๆ',
  'ค่อนข้างโหด',
  'ไม่ระบุเกรด',
] as const;

export const DEMO_USER_EMAIL = '66010452@nu.ac.th';
export const NU_LOGO_URL = '/assets/aistudio/image_1f2d5c26.png';

export interface FacultyGroup {
  groupName: string;
  faculties: string[];
}

export const NU_FACULTY_GROUPS: FacultyGroup[] = [
  {
    groupName: 'กลุ่มวิทยาศาสตร์สุขภาพ',
    faculties: [
      'คณะแพทยศาสตร์',
      'คณะทันตแพทยศาสตร์',
      'คณะพยาบาลศาสตร์',
      'คณะเภสัชศาสตร์',
      'คณะวิทยาศาสตร์การแพทย์',
      'คณะสหเวชศาสตร์',
      'คณะสาธารณสุขศาสตร์',
    ],
  },
  {
    groupName: 'กลุ่มวิทยาศาสตร์และเทคโนโลยี',
    faculties: [
      'คณะเกษตรศาสตร์ ทรัพยากรธรรมชาติและสิ่งแวดล้อม',
      'คณะวิศวกรรมศาสตร์',
      'คณะวิทยาศาสตร์',
      'คณะสถาปัตยกรรมศาสตร์ ศิลปะและการออกแบบ',
      'คณะโลจิสติกส์และดิจิทัลซัพพลายเชน',
      'วิทยาลัยพลังงานทดแทนและสมาร์ตกริดเทคโนโลยี',
      'วิทยาลัยเพื่อการค้นคว้าระดับรากฐาน',
    ],
  },
  {
    groupName: 'กลุ่มมนุษยศาสตร์และสังคมศาสตร์',
    faculties: [
      'คณะบริหารธุรกิจ เศรษฐศาสตร์และการสื่อสาร',
      'คณะศึกษาศาสตร์',
      'คณะมนุษยศาสตร์',
      'คณะนิติศาสตร์',
      'คณะสังคมศาสตร์',
      'วิทยาลัยนานาชาติ',
    ],
  },
];

export const INITIAL_COURSES = REAL_COURSES;
export const INITIAL_REVIEWS = REAL_REVIEWS;
