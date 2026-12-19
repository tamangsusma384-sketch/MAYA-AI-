import React, { useState } from 'react';
import {
  ArrowRight,
  MessageCircle,
  Mic,
  Send,
  Shirt,
} from 'lucide-react';
import {
  OUTFIT_CATALOG,
  PERSONALITY_MODES,
  QUICK_ACTIONS,
  VOICE_MODES,
} from '../data/catalog';
import {
  AssistantPreferences,
  AvatarState,
  ConversationThread,
  MemoryItem,
  NavTab,
  PersonalityMode,
  ReminderItem,
  UserProfile,
} from '../types/maya';
import { MayaAvatarStage } from './MayaAvatarStage';

interface HomeViewProps {
  profile: UserProfile;
  preferences: AssistantPreferences;
  avatar: AvatarState;
  conversations: ConversationThread[];
  memories: MemoryItem[];
  reminders: ReminderItem[];
  onNavigate: (tab: NavTab) => void;
  onQuickPrompt: (prompt: string, options?: { mode?: PersonalityMode; useSearch?: boolean }) => void;
  onOpenConversation: (conversationId: string) => void;
}

function getTimeGreeting(nickname: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${nickname}`;
  if (hour < 17) return `Good afternoon, ${nickname}`;
  if (hour < 21) return `Good evening, ${nickname}`;
  return `Late night vibes, ${nickname}`;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  preferences,
  avatar,
  conversations,
  memories,
  reminders,
  onNavigate,
  onQuickPrompt,
  onOpenConversation,
}) => {
  const [draft, setDraft] = useState('');

  const callName = profile.nickname || profile.displayName.split(' ')[0] || 'there';
  const activeMode =
    PERSONALITY_MODES.find((m) => m.id === preferences.personalityMode) ??
    PERSONALITY_MODES[0];
  const activeVoice =
    VOICE_MODES.find((v) => v.id === preferences.voiceMode) ?? VOICE_MODES[0];
  const activeOutfit =
    OUTFIT_CATALOG.find((o) => o.id === avatar.outfitId) ?? OUTFIT_CATALOG[0];
  const openReminders = reminders.filter((r) => !r.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onQuickPrompt(text);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Main hero split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-5">
          <MayaAvatarStage
            avatar={avatar}
            aspect="portrait"
            caption="Maya"
            subCaption={`${activeOutfit.name} · ${activeMode.label} Mode`}
            className="h-full max-h-[500px] w-full"
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E7DDD4] rounded-3xl p-6 sm:p-8">
          <div>
            <p className="text-xs text-[#6C5F58] tracking-wide">
              {activeMode.label} Mode · {activeVoice.label} tone ·{' '}
              <span className="capitalize">{preferences.preferredLanguage}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-balance text-[#231B18]">
              {getTimeGreeting(callName)}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#6C5F58] max-w-[54ch]">
              {activeMode.greeting}
            </p>

            {/* Primary controls */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('voice')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="h-4 w-4 shrink-0" />
                <span>Talk to Maya</span>
              </button>
              <button
                onClick={() => onNavigate('chat')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl border border-[#DFD3C8] bg-[#FAF6F2] text-[#231B18] text-sm font-medium hover:bg-[#F2EAE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Open Chat</span>
              </button>
              <button
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-[#6C5F58] text-sm font-medium hover:text-[#231B18] hover:bg-[#FAF6F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shirt className="h-4 w-4 shrink-0" />
                <span>Customize Outfit</span>
              </button>
            </div>
          </div>

          {/* Direct message composer */}
          <form onSubmit={handleSubmit} className="mt-7 pt-6 border-t border-[#EAE0D7]">
            <label htmlFor="home-maya-input" className="block text-xs font-medium text-[#6C5F58] mb-2">
              Say something to Maya
            </label>
            <div className="flex items-center gap-2">
              <input
                id="home-maya-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Batao, aaj kya baat karein?"
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18] placeholder:text-[#8E7F76] focus:border-[#8B2D47] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send message to Maya"
                className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl bg-[#8B2D47] text-white hover:bg-[#722138] disabled:opacity-45 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6C5F58] tabular-nums">
              <span>{memories.length} memories saved</span>
              <span aria-hidden="true">·</span>
              <span>{openReminders} open reminders</span>
              <span aria-hidden="true">·</span>
              <span>{conversations.length} conversations</span>
            </div>
          </form>
        </div>
      </section>

      {/* Quick actions grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-[#231B18]">Quick Actions</h2>
          <span className="text-xs text-[#6C5F58]">Tap to start instantly</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() =>
                onQuickPrompt(action.prompt, {
                  mode: action.mode,
                  useSearch: action.useSearch,
                })
              }
              className="group text-left min-h-[76px] p-4 rounded-2xl bg-white border border-[#E7DDD4] hover:border-[#8B2D47]/50 hover:bg-[#FCFAF8] transition-colors flex flex-col justify-between cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#231B18] group-hover:text-[#8B2D47] transition-colors">
                {action.label}
              </span>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#6C5F58]">
                <span>Ask Maya</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent conversations */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-[#231B18]">Recent Conversations</h2>
          <button
            onClick={() => onNavigate('chat')}
            className="text-xs font-medium text-[#8B2D47] hover:underline whitespace-nowrap cursor-pointer"
          >
            View all
          </button>
        </div>

        {conversations.length === 0 ? (
          <div className="bg-white border border-[#E7DDD4] rounded-2xl p-6 text-center">
            <p className="text-sm text-[#6C5F58]">
              No conversations yet. Send a message above or start a voice call with Maya.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E7DDD4] rounded-2xl divide-y divide-[#EFE7DF]">
            {conversations.slice(0, 4).map((conv) => {
              const modeLabel =
                PERSONALITY_MODES.find((m) => m.id === conv.mode)?.label || 'Girlfriend';
              return (
                <button
                  key={conv.id}
                  onClick={() => onOpenConversation(conv.id)}
                  className="w-full text-left px-5 py-4 hover:bg-[#FAF6F2] transition-colors flex items-center justify-between gap-4 cursor-pointer min-h-[64px]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#231B18] truncate">{conv.title}</p>
                    <p className="mt-0.5 text-xs text-[#6C5F58] truncate">
                      {conv.lastMessagePreview || 'Tap to continue chatting with Maya'}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2 text-xs text-[#6C5F58]">
                    <span className="hidden sm:inline">{modeLabel}</span>
                    <ArrowRight className="h-4 w-4 text-[#8B2D47]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
