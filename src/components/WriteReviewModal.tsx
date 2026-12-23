import { useEffect, useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import {
  Course,
  CourseCategory,
  DifficultyLevel,
  GradeOption,
  UserProfile,
} from '../types';
import { COURSE_CATEGORIES, GRADE_OPTIONS, SEMESTER_OPTIONS } from '../data/mockData';
import { StarRating } from './StarRating';

export interface ReviewSubmissionPayload {
  isNewCourse: boolean;
  existingCourseId?: string;
  newCourse?: {
    code: string;
    nameTh: string;
    nameEn: string;
    category: CourseCategory;
    faculty: string;
    credits: number;
    description: string;
  };
  category: CourseCategory;
  rating: number;
  difficulty: DifficultyLevel;
  grade: GradeOption;
  semester: string;
  contentAndWorkload: string;
  gradingAndExam: string;
  tips: string;
  isAnonymous: boolean;
}

interface WriteReviewModalProps {
  isOpen: boolean;
  courses: Course[];
  preselectedCourseId?: string | null;
  currentUser: UserProfile | null;
  onClose: () => void;
  onSubmit: (payload: ReviewSubmissionPayload) => void;
}

export function WriteReviewModal({
  isOpen,
  courses,
  preselectedCourseId,
  currentUser,
  onClose,
  onSubmit,
}: WriteReviewModalProps) {
  const [isNewCourse, setIsNewCourse] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [newCode, setNewCode] = useState('');
  const [newNameTh, setNewNameTh] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newFaculty, setNewFaculty] = useState('');
  const [newCredits, setNewCredits] = useState(3);
  const [category, setCategory] = useState<CourseCategory>(COURSE_CATEGORIES[0]);
  const [rating, setRating] = useState(5);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('ปานกลาง');
  const [grade, setGrade] = useState<GradeOption>('A');
  const [semester, setSemester] = useState(SEMESTER_OPTIONS[1]);
  const [contentAndWorkload, setContentAndWorkload] = useState('');
  const [gradingAndExam, setGradingAndExam] = useState('');
  const [tips, setTips] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (preselectedCourseId) {
      setIsNewCourse(false);
      setSelectedCourseId(preselectedCourseId);
      const found = courses.find((c) => c.id === preselectedCourseId);
      if (found) setCategory(found.category);
    } else if (courses.length > 0) {
      setIsNewCourse(false);
      setSelectedCourseId(courses[0].id);
      setCategory(courses[0].category);
    } else {
      setIsNewCourse(true);
    }
    setRating(5);
    setDifficulty('ปานกลาง');
    setGrade('A');
    setSemester(SEMESTER_OPTIONS[1]);
    setContentAndWorkload('');
    setGradingAndExam('');
    setTips('');
    setNewCode('');
    setNewNameTh('');
    setNewNameEn('');
    setNewFaculty('');
    setNewCredits(3);
    setIsAnonymous(false);
  }, [isOpen, preselectedCourseId, courses]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectExistingCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    const found = courses.find((c) => c.id === courseId);
    if (found) {
      setCategory(found.category);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isNewCourse) {
      if (!newCode.trim()) {
        setError('กรุณากรอกรหัสวิชา');
        return;
      }
      if (!newNameTh.trim()) {
        setError('กรุณากรอกชื่อวิชาภาษาไทย');
        return;
      }
    } else if (!selectedCourseId) {
      setError('กรุณาเลือกรายวิชาที่ต้องการรีวิว');
      return;
    }

    if (rating < 1 || rating > 5) {
      setError('กรุณาให้คะแนนความพึงพอใจ 1-5 ดาว');
      return;
    }
    if (!contentAndWorkload.trim()) {
      setError('กรุณาพิมพ์รายละเอียดว่า "เรียนประมาณไหน / มีงานอะไรบ้าง"');
      return;
    }
    if (!gradingAndExam.trim()) {
      setError('กรุณาพิมพ์รายละเอียด "การให้เกรดและข้อสอบเป็นอย่างไร"');
      return;
    }

    onSubmit({
      isNewCourse,
      existingCourseId: isNewCourse ? undefined : selectedCourseId,
      newCourse: isNewCourse
        ? {
            code: newCode.trim().toUpperCase(),
            nameTh: newNameTh.trim(),
            nameEn: newNameEn.trim() || newNameTh.trim(),
            category,
            faculty: newFaculty.trim() || 'ไม่ระบุคณะ',
            credits: newCredits,
            description: contentAndWorkload.trim().slice(0, 140),
          }
        : undefined,
      category,
      rating,
      difficulty,
      grade,
      semester,
      contentAndWorkload: contentAndWorkload.trim(),
      gradingAndExam: gradingAndExam.trim(),
      tips: tips.trim(),
      isAnonymous,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FFFFFF] w-full max-w-2xl max-h-[90vh] rounded-2xl border border-gray-200 shadow-xl flex flex-col overflow-hidden animate-modal-in">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h2 id="write-review-title" className="font-display text-xl font-bold text-gray-900">
              เขียนรีวิววิชาศึกษาทั่วไป (GE)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              แชร์ประสบการณ์การเรียนวิชา GE มหาวิทยาลัยนเรศวร เพื่อช่วยรุ่นน้องตัดสินใจ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto nu-scrollbar px-6 py-5 space-y-5 flex-1">
          {/* Course Selection Mode */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-900">
                รายวิชาที่ต้องการรีวิว
              </label>
              <button
                type="button"
                onClick={() => setIsNewCourse((prev) => !prev)}
                className="text-xs font-medium text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 cursor-pointer"
              >
                {isNewCourse ? (
                  <span>เลือกจากรายวิชาที่มีอยู่</span>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มวิชาใหม่</span>
                  </>
                )}
              </button>
            </div>

            {!isNewCourse ? (
              <select
                value={selectedCourseId}
                onChange={(e) => handleSelectExistingCourse(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.nameTh} ({c.category})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F9FAFB] border border-gray-200">
                <div>
                  <label htmlFor="newCode" className="block text-xs font-medium text-gray-700 mb-1">
                    รหัสวิชา <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="newCode"
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="เช่น 001410"
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white focus:border-[#F97316] text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="newCredits" className="block text-xs font-medium text-gray-700 mb-1">
                    หน่วยกิต
                  </label>
                  <select
                    id="newCredits"
                    value={newCredits}
                    onChange={(e) => setNewCredits(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white focus:border-[#F97316] text-sm outline-none"
                  >
                    {[1, 2, 3, 4, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} หน่วยกิต
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="newNameTh" className="block text-xs font-medium text-gray-700 mb-1">
                    ชื่อวิชา (ภาษาไทย) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="newNameTh"
                    type="text"
                    value={newNameTh}
                    onChange={(e) => setNewNameTh(e.target.value)}
                    placeholder="เช่น การออกแบบประสบการณ์ผู้ใช้"
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white focus:border-[#F97316] text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="newNameEn" className="block text-xs font-medium text-gray-700 mb-1">
                    ชื่อวิชา (ภาษาอังกฤษ)
                  </label>
                  <input
                    id="newNameEn"
                    type="text"
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    placeholder="เช่น User Experience Design"
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white focus:border-[#F97316] text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="newFaculty" className="block text-xs font-medium text-gray-700 mb-1">
                    หน่วยงานที่เปิดสอน
                  </label>
                  <input
                    id="newFaculty"
                    type="text"
                    value={newFaculty}
                    onChange={(e) => setNewFaculty(e.target.value)}
                    placeholder="เช่น สถานศึกษาทั่วไป มหาวิทยาลัยนเรศวร"
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white focus:border-[#F97316] text-sm outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Category & Semester */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="revCategory" className="block text-sm font-semibold text-gray-900 mb-1.5">
                กลุ่มวิชาศึกษาทั่วไป (GE)
              </label>
              <select
                id="revCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value as CourseCategory)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] text-sm text-gray-900 outline-none"
              >
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="revSemester" className="block text-sm font-semibold text-gray-900 mb-1.5">
                เทอม / ปีการศึกษาที่เรียน
              </label>
              <select
                id="revSemester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] text-sm text-gray-900 outline-none tabular-nums"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    เทอม {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Star Rating */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-1.5">
              ให้คะแนนความพึงพอใจ (1-5 ดาว)
            </label>
            <StarRating rating={rating} size="lg" interactive onChange={setRating} />
          </div>

          {/* Difficulty & Grade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                ระดับความยาก
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['ง่าย', 'ปานกลาง', 'ยาก'] as DifficultyLevel[]).map((level) => {
                  const selected = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`h-10 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-orange-50 border-[#F97316] text-[#C2410C]'
                          : 'bg-[#F9FAFB] border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="revGrade" className="block text-sm font-semibold text-gray-900 mb-1.5">
                เกรดที่ได้รับ / แนวโน้มเกรด
              </label>
              <select
                id="revGrade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeOption)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] text-sm text-gray-900 outline-none"
              >
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Content & Workload */}
          <div>
            <label htmlFor="revContent" className="block text-sm font-semibold text-gray-900 mb-1.5">
              เรียนประมาณไหน / มีงานอะไรบ้าง <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="revContent"
              rows={3}
              value={contentAndWorkload}
              onChange={(e) => setContentAndWorkload(e.target.value)}
              placeholder="เช่น เน้นฟังบรรยายหรือทำแล็บ มีงานกลุ่ม โปรเจกต์ หรือเช็กชื่อทุกคาบไหม..."
              className="w-full p-3.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 outline-none resize-y"
            />
          </div>

          {/* Grading & Exams */}
          <div>
            <label htmlFor="revGrading" className="block text-sm font-semibold text-gray-900 mb-1.5">
              การให้เกรดและข้อสอบเป็นอย่างไร <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="revGrading"
              rows={3}
              value={gradingAndExam}
              onChange={(e) => setGradingAndExam(e.target.value)}
              placeholder="เช่น ตัดอิงเกณฑ์หรืออิงกลุ่ม ข้อสอบเป็นปรนัยหรืออัตนัย ออกตรงสไลด์ไหม..."
              className="w-full p-3.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 outline-none resize-y"
            />
          </div>

          {/* Tips for Juniors */}
          <div>
            <label htmlFor="revTips" className="block text-sm font-semibold text-gray-900 mb-1.5">
              คำแนะนำสำหรับรุ่นน้อง <span className="text-xs font-normal text-gray-400">(ไม่บังคับ)</span>
            </label>
            <textarea
              id="revTips"
              rows={2}
              value={tips}
              onChange={(e) => setTips(e.target.value)}
              placeholder="เช่น ควรเตรียมตัวยังไง หรือเหมาะกับนิสิตสายไหน..."
              className="w-full p-3.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 outline-none resize-y"
            />
          </div>

          {/* Anonymous Checkbox */}
          <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#F97316] accent-[#F97316]"
            />
            <span>
              แสดงชื่อผู้รีวิวเป็น "ไม่ระบุตัวตน"
              {currentUser && !isAnonymous && (
                <span className="text-xs text-gray-400 ml-1.5">
                  (จะแสดงเป็น {currentUser.name})
                </span>
              )}
            </span>
          </label>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 px-3.5 py-2.5 rounded-xl" role="alert">
              {error}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium text-sm transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>ส่งรีวิว</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
