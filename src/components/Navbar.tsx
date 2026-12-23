import { LogOut, PenSquare, Search, X } from 'lucide-react';
import { UserProfile } from '../types';
import { NU_LOGO_URL } from '../data/mockData';
import { getInitials } from '../utils/storage';

interface NavbarProps {
  user: UserProfile | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenWriteReview: () => void;
  onGoHome: () => void;
  onLogout: () => void;
  onGoLogin: () => void;
}

export function Navbar({
  user,
  searchQuery,
  onSearchChange,
  onOpenWriteReview,
  onGoHome,
  onLogout,
  onGoLogin,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] rounded-lg"
            aria-label="กลับหน้าแรก มหาวิทยาลัยนเรศวร รีวิววิชา GE"
          >
            <img
              src={NU_LOGO_URL}
              alt="มหาวิทยาลัยนเรศวร"
              className="h-9 sm:h-11 w-auto object-contain shrink-0"
            />
            <span className="hidden xl:inline-block pl-3 border-l border-gray-200 font-display text-sm font-semibold text-[#C2410C]">
              รีวิววิชา GE
            </span>
          </button>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาจากรหัสวิชา หรือชื่อวิชา..."
              aria-label="ค้นหารายวิชา"
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F9FAFB] border border-gray-200 focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Action & User Profile */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={onOpenWriteReview}
              className="h-10 px-3.5 sm:px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <PenSquare className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">เขียนรีวิววิชาเรียน</span>
              <span className="sm:hidden">เขียนรีวิว</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2.5 pl-2.5 border-l border-gray-200">
                <div className="hidden lg:flex flex-col items-end leading-tight">
                  <span className="text-sm font-medium text-gray-900 max-w-[130px] truncate">
                    {user.name}
                  </span>
                  <span className="text-xs text-gray-500 tabular-nums">
                    {user.studentId}
                  </span>
                </div>
                <div
                  className="w-9 h-9 rounded-full bg-orange-50 border border-orange-200 text-[#C2410C] font-display font-semibold text-sm flex items-center justify-center shrink-0"
                  title={`${user.name} (${user.email})`}
                >
                  {getInitials(user.name)}
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  title="ออกจากระบบ"
                  aria-label="ออกจากระบบ"
                  className="h-9 px-2.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden xl:inline">ออกจากระบบ</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onGoLogin}
                className="h-10 px-3.5 rounded-xl border border-gray-200 hover:border-[#F97316] hover:text-[#C2410C] text-gray-700 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar (shown compactly under header) */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาจากรหัสวิชา หรือชื่อวิชา..."
              aria-label="ค้นหารายวิชา"
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F9FAFB] border border-gray-200 focus:bg-white focus:border-[#F97316] focus:ring-2 focus:ring-orange-100 text-sm text-gray-900 placeholder:text-gray-400 transition-colors outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
