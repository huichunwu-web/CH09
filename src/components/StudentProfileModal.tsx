import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { StudentProfile } from '../types/study';

interface StudentProfileModalProps {
  isOpen: boolean;
  initialProfile: StudentProfile;
  onSave: (profile: StudentProfile) => void;
  onClose: () => void;
}

export function StudentProfileModal({
  isOpen,
  initialProfile,
  onSave,
  onClose,
}: StudentProfileModalProps) {
  const [studentId, setStudentId] = useState(initialProfile.studentId);
  const [studentName, setStudentName] = useState(initialProfile.studentName);
  const [className, setClassName] = useState(initialProfile.className);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStudentId(initialProfile.studentId);
      setStudentName(initialProfile.studentName);
      setClassName(initialProfile.className);
      setError('');
    }
  }, [isOpen, initialProfile]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !studentName.trim()) {
      setError('請完整填寫學生學號與姓名，以便匯出正式 PDF 報告。');
      return;
    }
    onSave({
      studentId: studentId.trim(),
      studentName: studentName.trim(),
      className: className.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="student-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              學生資料登錄
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              學號與姓名將同步儲存於本機並印製於測驗成績 PDF 報告中。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="cursor-pointer rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="modal-student-id"
              className="block text-sm font-medium text-slate-700"
            >
              學生學號 <span className="text-red-600">*</span>
            </label>
            <input
              id="modal-student-id"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="例如：B11209001"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>

          <div>
            <label
              htmlFor="modal-student-name"
              className="block text-sm font-medium text-slate-700"
            >
              學生姓名 <span className="text-red-600">*</span>
            </label>
            <input
              id="modal-student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="例如：王小明"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>

          <div>
            <label
              htmlFor="modal-class-name"
              className="block text-sm font-medium text-slate-700"
            >
              班級或系所（選填）
            </label>
            <input
              id="modal-class-name"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="例如：餐旅管理系二年甲班"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="cursor-pointer whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              儲存學生資料
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
