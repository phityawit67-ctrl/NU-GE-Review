import { useEffect, useMemo, useRef, useState } from 'react';
import { Building2, Check, ChevronDown, Search } from 'lucide-react';
import { NU_FACULTY_GROUPS } from '../data/mockData';

interface FacultySelectProps {
  id?: string;
  value: string;
  onChange: (faculty: string) => void;
}

export function FacultySelect({ id = 'faculty', value, onChange }: FacultySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 20);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NU_FACULTY_GROUPS;
    return NU_FACULTY_GROUPS.map((group) => ({
      ...group,
      faculties: group.faculties.filter(
        (name) =>
          name.toLowerCase().includes(q) || group.groupName.toLowerCase().includes(q)
      ),
    })).filter((group) => group.faculties.length > 0);
  }, [query]);

  const handleSelect = (faculty: string) => {
    onChange(faculty);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl border text-left text-sm transition-colors outline-none cursor-pointer relative ${
          isOpen
            ? 'bg-white border-[#F97316] ring-2 ring-orange-100 text-gray-900'
            : 'bg-[#F9FAFB] hover:bg-white border-gray-200 text-gray-900'
        }`}
      >
        <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <span className="block truncate">{value}</span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#F97316]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="เลือกคณะหรือวิทยาลัย มหาวิทยาลัยนเรศวร"
          className="absolute left-0 right-0 mt-1.5 z-40 bg-white rounded-2xl border border-orange-200/80 shadow-lg overflow-hidden animate-fade-in"
        >
          {/* Search filter */}
          <div className="p-2.5 border-b border-gray-100 bg-[#FFFBF7]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาคณะหรือวิทยาลัย..."
                className="w-full h-9 pl-8 pr-3 rounded-lg bg-white border border-gray-200 focus:border-[#F97316] text-xs text-gray-900 placeholder:text-gray-400 outline-none"
              />
            </div>
          </div>

          {/* Scrollable grouped list with custom orange scrollbar */}
          <div className="max-h-[250px] overflow-y-auto nu-scrollbar p-1.5 space-y-2">
            {filteredGroups.length === 0 ? (
              <div className="py-6 text-center text-xs text-gray-400">
                ไม่พบคณะหรือวิทยาลัยที่ค้นหา
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.groupName}>
                  <div className="sticky top-0 z-10 px-2.5 py-1.5 bg-white/95 backdrop-blur-xs text-[11px] font-display font-semibold text-[#C2410C] border-b border-orange-100/80">
                    {group.groupName} ({group.faculties.length})
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {group.faculties.map((faculty) => {
                      const selected = faculty === value;
                      return (
                        <button
                          key={faculty}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => handleSelect(faculty)}
                          className={`w-full px-3 py-2 rounded-lg text-left text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? 'bg-orange-50 text-[#C2410C] font-medium'
                              : 'text-gray-700 hover:bg-[#F9FAFB] hover:text-gray-900'
                          }`}
                        >
                          <span className="leading-snug">{faculty}</span>
                          {selected && <Check className="w-4 h-4 text-[#F97316] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
