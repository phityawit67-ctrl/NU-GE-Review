import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { StoredAccount, UserProfile } from '../types';
import {
  COURSE_CATEGORIES,
  DEMO_USER_EMAIL,
  NU_FACULTY_GROUPS,
  NU_LOGO_URL,
} from '../data/mockData';
import { loadAccounts, saveAccounts } from '../utils/storage';
import {
  evaluatePasswordStrength,
  generateSalt,
  hashPassword,
  isLegacyPlaintextAccount,
  isValidUniversityEmail,
  verifyPassword,
} from '../utils/authSecurity';
import { FacultySelect } from './FacultySelect';

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
  onBrowseAsGuest: () => void;
  courseCount: number;
  reviewCount: number;
}

const NU_REAL_PHOTO = '/assets/images/nu_statue_real.jpg';
const FALLBACK_PHOTO = '/src/assets/images/campus_study_hero_1798013305087.jpg';

const DEFAULT_FACULTY = NU_FACULTY_GROUPS[1].faculties[1]; // คณะวิศวกรรมศาสตร์

export function LoginPage({
  onLogin,
  onBrowseAsGuest,
  courseCount,
  reviewCount,
}: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [faculty, setFaculty] = useState(DEFAULT_FACULTY);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoSrc, setPhotoSrc] = useState(NU_REAL_PHOTO);
  const [photoFailed, setPhotoFailed] = useState(false);

  const strength = evaluatePasswordStrength(password);

  const handlePhotoError = () => {
    if (photoSrc === NU_REAL_PHOTO) {
      setPhotoSrc(FALLBACK_PHOTO);
    } else {
      setPhotoFailed(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailCheck = isValidUniversityEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.message ?? 'อนุญาตเฉพาะอีเมลมหาวิทยาลัยที่ลงท้ายด้วย .ac.th เท่านั้น');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const studentId = normalizedEmail.split('@')[0];
    setIsSubmitting(true);

    try {
      const accounts = loadAccounts();

      if (mode === 'register') {
        if (!fullName.trim() || fullName.trim().length < 2) {
          setError('กรุณากรอกชื่อ-นามสกุล หรือชื่อที่ต้องการแสดงอย่างน้อย 2 ตัวอักษร');
          return;
        }
        if (!strength.checks.length || !strength.checks.hasLetter || !strength.checks.hasNumber) {
          setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร และประกอบด้วยตัวอักษรและตัวเลข');
          return;
        }
        if (password !== confirmPassword) {
          setError('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');
          return;
        }

        const exists = accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail);
        if (exists) {
          setError('อีเมลมหาวิทยาลัยนี้ถูกลงทะเบียนไว้แล้ว กรุณาเข้าสู่ระบบ');
          return;
        }

        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        const newAccount: StoredAccount = {
          id: `user-${Date.now()}`,
          name: fullName.trim(),
          studentId,
          email: normalizedEmail,
          faculty,
          passwordHash,
          passwordSalt: salt,
        };
        saveAccounts([...accounts, newAccount]);

        const { passwordHash: _h, passwordSalt: _s, ...profile } = newAccount;
        onLogin(profile);
        return;
      }

      // Login mode — verify against salted PBKDF2 hash
      if (!password) {
        setError('กรุณากรอกรหัสผ่าน');
        return;
      }

      const matched = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);

      if (!matched || isLegacyPlaintextAccount(matched)) {
        setError(
          'ไม่พบบัญชีอีเมลนี้ กรุณาสมัครสมาชิกก่อนหรือกดเข้าสู่ระบบด้วยอีเมลมหาวิทยาลัย'
        );
        return;
      }

      const isMatch = await verifyPassword(password, matched.passwordSalt, matched.passwordHash);
      if (!isMatch) {
        setError('รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่อีกครั้ง');
        return;
      }

      const { passwordHash: _h, passwordSalt: _s, ...profile } = matched;
      onLogin(profile);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUniversityDemoLogin = () => {
    setError('');
    onLogin({
      id: 'demo-student-66010452',
      name: 'ธนากร ศรีสุข',
      studentId: '66010452',
      email: DEMO_USER_EMAIL,
      faculty: 'คณะวิศวกรรมศาสตร์',
      isDemo: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col lg:flex-row">
      {/* Left Real Naresuan University Photo Column */}
      <div className="relative lg:w-[50%] xl:w-[54%] min-h-[290px] lg:min-h-screen overflow-hidden bg-orange-50 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        {!photoFailed ? (
          <img
            src={photoSrc}
            alt="พระบรมราชานุสาวรีย์สมเด็จพระนเรศวรมหาราช ณ มหาวิทยาลัยนเรศวร"
            referrerPolicy="no-referrer"
            onError={handlePhotoError}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 elephant-pattern-bg" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-900/45 to-gray-900/20"
          aria-hidden="true"
        />

        {/* Brand Logo on crisp white card */}
        <div className="relative z-10">
          <div className="inline-flex items-center bg-white rounded-2xl px-4 py-2.5 shadow-sm">
            <img
              src={NU_LOGO_URL}
              alt="มหาวิทยาลัยนเรศวร"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-lg mt-12 lg:mt-0">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-tight [text-wrap:balance]">
            รวมรีวิววิชาศึกษาทั่วไป (GE) มหาวิทยาลัยนเรศวร
          </h1>
          <p className="mt-4 text-sm sm:text-base text-gray-200 leading-relaxed">
            ศูนย์รวมรีวิวจริงเฉพาะวิชาศึกษาทั่วไป (GE) สำหรับนิสิตมหาวิทยาลัยนเรศวร
            ค้นหาสัดส่วนเกรด A ระดับความยาก และคำแนะนำจากรุ่นพี่ก่อนกดลงทะเบียน
          </p>

          <div className="mt-7 pt-6 border-t border-white/20 flex items-center gap-6 text-white/95 text-sm">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums">{courseCount}</div>
              <div className="text-xs text-gray-300 mt-0.5">วิชา GE พร้อมรีวิว</div>
            </div>
            <div className="h-8 w-px bg-white/20" aria-hidden="true" />
            <div>
              <div className="font-display text-2xl font-bold tabular-nums">{reviewCount}</div>
              <div className="text-xs text-gray-300 mt-0.5">รีวิวจากนิสิตจริง</div>
            </div>
            <div className="h-8 w-px bg-white/20" aria-hidden="true" />
            <div>
              <div className="font-display text-2xl font-bold tabular-nums">
                {COURSE_CATEGORIES.length}
              </div>
              <div className="text-xs text-gray-300 mt-0.5">กลุ่มวิชา GE</div>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-white/70">
            ภาพถ่ายจริง: พระบรมราชานุสาวรีย์สมเด็จพระนเรศวรมหาราช ณ มหาวิทยาลัยนเรศวร (Wikimedia Commons)
          </p>
        </div>
      </div>

      {/* Right Auth Form Column with subtle plump orange elephant motif */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 elephant-pattern-soft">
        <div className="w-full max-w-[440px] bg-white rounded-2xl border border-gray-200 shadow-xs p-6 sm:p-8 animate-fade-in">
          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-[26px] font-bold text-gray-900">
              {mode === 'login' ? 'เข้าสู่ระบบนิสิต' : 'สมัครสมาชิกนิสิต'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {mode === 'login'
                ? 'รองรับเฉพาะอีเมลมหาวิทยาลัยที่ลงท้ายด้วย .ac.th เท่านั้น'
                : 'สมัครสมาชิกด้วยอีเมลมหาวิทยาลัย (.ac.th) เท่านั้น'}
            </p>
          </div>

          {/* Mode Toggle Segmented Tabs */}
          <div className="grid grid-cols-2 p-1 bg-[#F9FAFB] border border-gray-200 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-gray-900 shadow-xs border border-gray-200/70'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-gray-900 shadow-xs border border-gray-200/70'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              สมัครสมาชิก
            </button>
          </div>

          {/* Instant University Login Button */}
          <button
            type="button"
            onClick={handleUniversityDemoLogin}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#C2410C] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <GraduationCap className="w-5 h-5 text-[#F97316]" />
            <span>เข้าสู่ระบบด้วยอีเมลมหาวิทยาลัย</span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">หรือใช้อีเมล .ac.th ที่ลงทะเบียน</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5">
                    ชื่อ-นามสกุล หรือชื่อที่แสดง
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="เช่น ณัฐพล ใจดี"
                      className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="faculty" className="block text-sm font-medium text-gray-700 mb-1.5">
                    คณะ / วิทยาลัยที่สังกัด
                  </label>
                  <FacultySelect id="faculty" value={faculty} onChange={setFaculty} />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                อีเมลมหาวิทยาลัย (.ac.th เท่านั้น)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="เช่น student@nu.ac.th"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                รหัสผ่าน
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัวอักษร (ตัวอักษร + ตัวเลข)' : 'กรอกรหัสผ่านของคุณ'}
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 rounded-md cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength Meter (Register mode) */}
              {mode === 'register' && password.length > 0 && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength.score >= level ? strength.barColor : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-xs font-medium whitespace-nowrap ${strength.textColor}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 ${strength.checks.length ? 'text-emerald-700' : 'text-gray-400'}`}>
                      <Check className="w-3 h-3" /> อย่างน้อย 8 ตัวอักษร
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.hasLetter ? 'text-emerald-700' : 'text-gray-400'}`}>
                      <Check className="w-3 h-3" /> มีตัวอักษรภาษาอังกฤษ
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.hasNumber ? 'text-emerald-700' : 'text-gray-400'}`}>
                      <Check className="w-3 h-3" /> มีตัวเลข (0-9)
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.hasSpecialOrUpper ? 'text-emerald-700' : 'text-gray-400'}`}>
                      <Check className="w-3 h-3" /> ตัวพิมพ์ใหญ่/สัญลักษณ์
                    </span>
                  </div>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                  ยืนยันรหัสผ่าน
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านอีกครั้งให้ตรงกัน"
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl border border-gray-200 bg-[#F9FAFB] focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'ซ่อนรหัสผ่านยืนยัน' : 'แสดงรหัสผ่านยืนยัน'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 rounded-md cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 px-3.5 py-2.5 rounded-xl" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:bg-gray-300 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer disabled:cursor-not-allowed"
            >
              <span>
                {isSubmitting
                  ? 'กำลังตรวจสอบ...'
                  : mode === 'login'
                  ? 'เข้าสู่ระบบ'
                  : 'สมัครสมาชิก'}
              </span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
            <span>รหัสผ่านถูกเข้ารหัสแบบ PBKDF2 + Salt · รับเฉพาะอีเมล .ac.th</span>
          </div>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={onBrowseAsGuest}
              className="text-sm text-gray-500 hover:text-[#F97316] underline underline-offset-4 transition-colors cursor-pointer"
            >
              เข้าดูรีวิวรายวิชาก่อนโดยไม่ต้องเข้าสู่ระบบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
