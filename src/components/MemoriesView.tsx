import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { MEMORY_CATEGORIES } from '../data/catalog';
import {
  MemoryCategory,
  MemoryItem,
  ReminderCategory,
  ReminderItem,
} from '../types/maya';

interface MemoriesViewProps {
  memories: MemoryItem[];
  reminders: ReminderItem[];
  memoryConsent: boolean;
  onToggleConsent: (enabled: boolean) => void;
  onAddMemory: (input: {
    category: MemoryCategory;
    title: string;
    content: string;
    importance: 'core' | 'high' | 'normal';
  }) => Promise<void>;
  onUpdateMemory: (
    id: string,
    input: {
      category: MemoryCategory;
      title: string;
      content: string;
      importance: 'core' | 'high' | 'normal';
    }
  ) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onAddReminder: (input: {
    title: string;
    dueDate: string;
    timeLabel: string;
    category: ReminderCategory;
  }) => Promise<void>;
  onToggleReminder: (id: string, completed: boolean) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
}

export const MemoriesView: React.FC<MemoriesViewProps> = ({
  memories,
  reminders,
  memoryConsent,
  onToggleConsent,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}) => {
  const [section, setSection] = useState<'memories' | 'reminders'>('memories');
  const [filterCat, setFilterCat] = useState<MemoryCategory | 'all'>('all');

  // Memory form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [memTitle, setMemTitle] = useState('');
  const [memContent, setMemContent] = useState('');
  const [memCat, setMemCat] = useState<MemoryCategory>('favorites');
  const [memImp, setMemImp] = useState<'core' | 'high' | 'normal'>('normal');
  const [savingMem, setSavingMem] = useState(false);

  // Reminder form
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('');
  const [remTime, setRemTime] = useState('');
  const [remCat, setRemCat] = useState<ReminderCategory>('personal');

  const filteredMemories =
    filterCat === 'all' ? memories : memories.filter((m) => m.category === filterCat);

  const resetMemForm = () => {
    setEditingId(null);
    setMemTitle('');
    setMemContent('');
    setMemCat('favorites');
    setMemImp('normal');
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim() || !memContent.trim()) return;
    setSavingMem(true);
    try {
      const payload = {
        category: memCat,
        title: memTitle.trim(),
        content: memContent.trim(),
        importance: memImp,
      };
      if (editingId) {
        await onUpdateMemory(editingId, payload);
      } else {
        await onAddMemory(payload);
      }
      resetMemForm();
    } finally {
      setSavingMem(false);
    }
  };

  const startEdit = (m: MemoryItem) => {
    setEditingId(m.id);
    setMemTitle(m.title);
    setMemContent(m.content);
    setMemCat(m.category);
    setMemImp(m.importance);
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    await onAddReminder({
      title: remTitle.trim(),
      dueDate: remDate || new Date().toISOString().slice(0, 10),
      timeLabel: remTime || '09:00',
      category: remCat,
    });
    setRemTitle('');
    setRemDate('');
    setRemTime('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231B18]">
            Memories &amp; Planner
          </h1>
          <p className="mt-1 text-sm text-[#6C5F58]">
            Maya only remembers details stored here with your permission.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EAE2] self-start">
          <button
            onClick={() => setSection('memories')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              section === 'memories'
                ? 'bg-white text-[#231B18]'
                : 'text-[#6C5F58] hover:text-[#231B18]'
            }`}
          >
            Memories ({memories.length})
          </button>
          <button
            onClick={() => setSection('reminders')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              section === 'reminders'
                ? 'bg-white text-[#231B18]'
                : 'text-[#6C5F58] hover:text-[#231B18]'
            }`}
          >
            Reminders ({reminders.filter((r) => !r.completed).length})
          </button>
        </div>
      </div>

      {section === 'memories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form
            onSubmit={handleSaveMemory}
            className="lg:col-span-5 bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#231B18]">
                {editingId ? 'Edit Memory' : 'Add Memory'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetMemForm}
                  className="text-xs text-[#6C5F58] hover:text-[#231B18] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <label className="flex items-center justify-between gap-3 py-2 border-y border-[#EFE7DF] cursor-pointer">
              <span className="text-xs font-medium text-[#231B18]">
                Allow Maya to use saved memories in chat
              </span>
              <input
                type="checkbox"
                checked={memoryConsent}
                onChange={(e) => onToggleConsent(e.target.checked)}
                className="h-4 w-4 accent-[#8B2D47]"
              />
            </label>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Category</label>
              <select
                value={memCat}
                onChange={(e) => setMemCat(e.target.value as MemoryCategory)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              >
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Title</label>
              <input
                type="text"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                placeholder="e.g., Favorite coffee or Birthday"
                maxLength={80}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Details</label>
              <textarea
                value={memContent}
                onChange={(e) => setMemContent(e.target.value)}
                placeholder="Write what you want Maya to truthfully remember..."
                rows={3}
                maxLength={500}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Importance</label>
              <div className="grid grid-cols-3 gap-2">
                {(['core', 'high', 'normal'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setMemImp(lvl)}
                    className={`min-h-[38px] rounded-lg text-xs font-medium capitalize border transition-colors cursor-pointer ${
                      memImp === lvl
                        ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                        : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingMem || !memTitle.trim() || !memContent.trim()}
              className="w-full min-h-[44px] rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Save Changes' : 'Save Memory'}</span>
            </button>
          </form>

          {/* List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setFilterCat('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  filterCat === 'all'
                    ? 'bg-[#231B18] text-white'
                    : 'bg-white border border-[#E7DDD4] text-[#6C5F58]'
                }`}
              >
                All
              </button>
              {MEMORY_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setFilterCat(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCat === c.id
                      ? 'bg-[#231B18] text-white'
                      : 'bg-white border border-[#E7DDD4] text-[#6C5F58]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {filteredMemories.length === 0 ? (
              <div className="bg-white border border-[#E7DDD4] rounded-2xl p-8 text-center">
                <p className="text-sm text-[#6C5F58]">
                  No memories in this category yet. Add something you’d like Maya to remember.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#E7DDD4] rounded-2xl divide-y divide-[#EFE7DF]">
                {filteredMemories.map((m) => {
                  const catLabel =
                    MEMORY_CATEGORIES.find((c) => c.id === m.category)?.label || m.category;
                  return (
                    <div key={m.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs text-[#6C5F58] capitalize">
                          {catLabel} · {m.importance}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#231B18]">{m.title}</p>
                        <p className="mt-1 text-sm text-[#6C5F58] leading-relaxed">{m.content}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => startEdit(m)}
                          aria-label={`Edit ${m.title}`}
                          className="h-9 w-9 flex items-center justify-center rounded-lg text-[#6C5F58] hover:bg-[#FAF6F2] hover:text-[#231B18] cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => void onDeleteMemory(m.id)}
                          aria-label={`Delete ${m.title}`}
                          className="h-9 w-9 flex items-center justify-center rounded-lg text-[#6C5F58] hover:bg-[#FDF2F4] hover:text-[#8B2D47] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveReminder}
            className="lg:col-span-5 bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-[#231B18]">New Reminder</h2>
            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Task</label>
              <input
                type="text"
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="e.g., Revise React hooks or Buy flowers"
                maxLength={120}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6C5F58] mb-1">Date</label>
                <input
                  type="date"
                  value={remDate}
                  onChange={(e) => setRemDate(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6C5F58] mb-1">Time</label>
                <input
                  type="time"
                  value={remTime}
                  onChange={(e) => setRemTime(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">Category</label>
              <div className="grid grid-cols-4 gap-2">
                {(['personal', 'work', 'study', 'special'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setRemCat(cat)}
                    className={`min-h-[38px] rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                      remCat === cat
                        ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                        : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={!remTitle.trim()}
              className="w-full min-h-[44px] rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] disabled:opacity-50 cursor-pointer"
            >
              Add Reminder
            </button>
          </form>

          <div className="lg:col-span-7">
            {reminders.length === 0 ? (
              <div className="bg-white border border-[#E7DDD4] rounded-2xl p-8 text-center">
                <p className="text-sm text-[#6C5F58]">
                  No reminders saved yet. Add a daily task or special date for Maya to keep track
                  of.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#E7DDD4] rounded-2xl divide-y divide-[#EFE7DF]">
                {reminders.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 flex items-center justify-between gap-4 min-h-[64px]"
                  >
                    <button
                      onClick={() => void onToggleReminder(r.id, !r.completed)}
                      className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span
                        className={`h-6 w-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          r.completed
                            ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                            : 'border-[#C9B9AC] bg-white'
                        }`}
                      >
                        {r.completed && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            r.completed ? 'line-through text-[#8E7F76]' : 'text-[#231B18]'
                          }`}
                        >
                          {r.title}
                        </p>
                        <p className="text-xs text-[#6C5F58] capitalize tabular-nums">
                          {r.category} · {r.dueDate} · {r.timeLabel}
                        </p>
                      </div>
                    </button>
                    <button
                      onClick={() => void onDeleteReminder(r.id)}
                      aria-label={`Delete ${r.title}`}
                      className="h-9 w-9 flex items-center justify-center rounded-lg text-[#6C5F58] hover:bg-[#FDF2F4] hover:text-[#8B2D47] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
