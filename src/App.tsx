import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { BookOpen, Home, MessageCircle, Mic, UserRound } from 'lucide-react';
import { auth, testConnection } from './firebase';
import {
  DEFAULT_AVATAR,
  DEFAULT_PREFERENCES,
  OUTFIT_CATALOG,
} from './data/catalog';
import {
  addSavedOutfit,
  appendMessage,
  createConversation,
  createMemory,
  createReminder,
  deleteReminder,
  deleteSavedOutfit,
  ensureUserWorkspace,
  fetchConversations,
  fetchMemories,
  fetchMessages,
  fetchReminders,
  fetchSavedOutfits,
  removeMemory,
  saveAvatarState,
  savePreferences,
  toggleReminder,
  updateConversationPreview,
  updateMemory,
  updateUserIdentity,
} from './services/firestoreService';
import {
  AssistantPreferences,
  AvatarState,
  ChatMessage,
  ChatSource,
  ConversationThread,
  MemoryCategory,
  MemoryItem,
  NavTab,
  PersonalityMode,
  ReminderCategory,
  ReminderItem,
  SavedOutfit,
  SuggestedMemory,
  UserProfile,
} from './types/maya';
import { useSpeechEngine } from './hooks/useSpeechEngine';
import { AuthGate } from './components/AuthGate';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { VoiceView } from './components/VoiceView';
import { MemoriesView } from './components/MemoriesView';
import { ProfileView } from './components/ProfileView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'voice', label: 'Voice', icon: Mic },
  { id: 'memories', label: 'Memories', icon: BookOpen },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [bootLoading, setBootLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  const [profile, setProfile] = useState<UserProfile>({
    uid: '',
    displayName: 'Friend',
    email: '',
  });
  const [preferences, setPreferences] = useState<AssistantPreferences>(DEFAULT_PREFERENCES);
  const [avatar, setAvatar] = useState<AvatarState>(DEFAULT_AVATAR);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [conversations, setConversations] = useState<ConversationThread[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [suggestedMemory, setSuggestedMemory] = useState<SuggestedMemory | null>(null);
  const [voiceLastReply, setVoiceLastReply] = useState('');

  const speech = useSpeechEngine();
  const continuousListenRef = useRef(false);

  // Boot connection check + Auth observer
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Hydrate user data from Firestore when authenticated
  useEffect(() => {
    if (!firebaseUser) {
      setSavedOutfits([]);
      setMemories([]);
      setReminders([]);
      setConversations([]);
      setMessages([]);
      setActiveConversationId(null);
      return;
    }

    let cancelled = false;
    setBootLoading(true);
    (async () => {
      try {
        const [ws, saved, mems, rems, convs] = await Promise.all([
          ensureUserWorkspace({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
          }),
          fetchSavedOutfits(firebaseUser.uid),
          fetchMemories(firebaseUser.uid),
          fetchReminders(firebaseUser.uid),
          fetchConversations(firebaseUser.uid),
        ]);
        if (cancelled) return;
        setProfile(ws.profile);
        setPreferences(ws.preferences);
        setAvatar(ws.avatar);
        setSavedOutfits(saved);
        setMemories(mems);
        setReminders(rems);
        setConversations(convs);

        if (convs.length > 0) {
          setActiveConversationId(convs[0].id);
          const msgs = await fetchMessages(firebaseUser.uid, convs[0].id);
          if (!cancelled) setMessages(msgs);
        }
      } catch (err) {
        console.error('Failed to hydrate MAYA AI data:', err);
      } finally {
        if (!cancelled) setBootLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [firebaseUser]);

  const handleSelectConversation = useCallback(
    async (convId: string) => {
      if (!firebaseUser) return;
      setActiveConversationId(convId);
      setActiveTab('chat');
      setChatError(null);
      const msgs = await fetchMessages(firebaseUser.uid, convId);
      setMessages(msgs);
    },
    [firebaseUser]
  );

  const handleNewConversation = useCallback(async () => {
    if (!firebaseUser) return;
    const conv = await createConversation(
      firebaseUser.uid,
      `Chat · ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      preferences.personalityMode
    );
    setConversations((prev) => [conv, ...prev]);
    setActiveConversationId(conv.id);
    setMessages([]);
    setSuggestedMemory(null);
    setChatError(null);
    setActiveTab('chat');
  }, [firebaseUser, preferences.personalityMode]);

  const handleUpdatePreferences = useCallback(
    async (patch: Partial<AssistantPreferences>) => {
      const next: AssistantPreferences = { ...preferences, ...patch };
      setPreferences(next);
      if (firebaseUser) {
        await savePreferences(firebaseUser.uid, next);
      }
    },
    [firebaseUser, preferences]
  );

  const handleSendMessage = useCallback(
    async (payload: {
      text: string;
      imageAttachment?: { data: string; mimeType: string; previewUrl: string; label: string };
      documentText?: string;
      documentLabel?: string;
      useSearch?: boolean;
      overrideMode?: PersonalityMode;
      speakReply?: boolean;
    }): Promise<string | null> => {
      if (!firebaseUser) return null;
      const modeToUse = payload.overrideMode ?? preferences.personalityMode;
      if (payload.overrideMode && payload.overrideMode !== preferences.personalityMode) {
        void handleUpdatePreferences({ personalityMode: payload.overrideMode });
      }

      setChatError(null);
      setSuggestedMemory(null);
      setIsSending(true);

      try {
        let convId = activeConversationId;
        if (!convId) {
          const title = (payload.text || payload.documentLabel || payload.imageAttachment?.label || 'Chat with Maya').slice(0, 60);
          const conv = await createConversation(firebaseUser.uid, title, modeToUse);
          setConversations((prev) => [conv, ...prev]);
          convId = conv.id;
          setActiveConversationId(convId);
        }

        const displayUserText =
          payload.text ||
          (payload.imageAttachment
            ? `Shared an image: ${payload.imageAttachment.label}`
            : `Shared a document: ${payload.documentLabel}`);

        const savedUserMsg = await appendMessage(firebaseUser.uid, convId, {
          role: 'user',
          text: displayUserText,
          language: preferences.preferredLanguage,
          emotion: preferences.voiceMode,
          hasAttachment: Boolean(payload.imageAttachment || payload.documentText),
          attachmentLabel: payload.imageAttachment?.label || payload.documentLabel,
        });

        const userMsgWithPreview: ChatMessage = {
          ...savedUserMsg,
          imagePreviewUrl: payload.imageAttachment?.previewUrl,
        };
        setMessages((prev) => [...prev, userMsgWithPreview]);

        const historyPayload = messages.slice(-10).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await fetch('/api/maya/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: payload.text,
            history: historyPayload,
            mode: modeToUse,
            language: preferences.preferredLanguage,
            voiceMode: preferences.voiceMode,
            memoryConsent: preferences.memoryConsent,
            memories: memories.map((m) => ({
              category: m.category,
              title: m.title,
              content: m.content,
            })),
            userProfile: {
              displayName: profile.displayName,
              nickname: profile.nickname,
              birthday: profile.birthday,
            },
            imageAttachment: payload.imageAttachment
              ? {
                  data: payload.imageAttachment.data,
                  mimeType: payload.imageAttachment.mimeType,
                }
              : undefined,
            documentText: payload.documentText,
            useSearch: payload.useSearch,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          sources?: ChatSource[];
          usedSearch?: boolean;
          error?: string;
        };

        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'Maya could not reply right now.');
        }

        const savedModelMsg = await appendMessage(firebaseUser.uid, convId, {
          role: 'model',
          text: data.reply,
          language: preferences.preferredLanguage,
          emotion: preferences.voiceMode,
          hasAttachment: false,
        });

        const modelMsgFull: ChatMessage = {
          ...savedModelMsg,
          sources: data.sources,
          usedSearch: data.usedSearch,
        };
        setMessages((prev) => [...prev, modelMsgFull]);
        setVoiceLastReply(data.reply);

        void updateConversationPreview(firebaseUser.uid, convId, data.reply, modeToUse);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? { ...c, lastMessagePreview: data.reply!.slice(0, 180), mode: modeToUse }
              : c
          )
        );

        // Suggest saving personal memory if consent enabled
        if (preferences.memoryConsent && payload.text.length >= 16) {
          void fetch('/api/maya/memory-suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userMessage: payload.text }),
          })
            .then((r) => r.json())
            .then((d: { suggestion?: SuggestedMemory | null }) => {
              if (d.suggestion) setSuggestedMemory(d.suggestion);
            })
            .catch(() => {});
        }

        // Speak reply if requested (Voice tab or auto-speak preference)
        if (payload.speakReply || preferences.voiceAutoSpeak) {
          void speech.speak({
            text: data.reply,
            voiceMode: preferences.voiceMode,
            voiceName: preferences.voiceName,
            language: preferences.preferredLanguage,
            speed: preferences.voiceSpeed,
            messageId: savedModelMsg.id,
          });
        }

        return data.reply;
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Something went wrong.');
        return null;
      } finally {
        setIsSending(false);
      }
    },
    [
      firebaseUser,
      activeConversationId,
      preferences,
      messages,
      memories,
      profile,
      speech,
      handleUpdatePreferences,
    ]
  );

  // Continuous voice listen handler
  const handleToggleVoiceListen = useCallback(
    (continuous: boolean) => {
      if (speech.isListening) {
        continuousListenRef.current = false;
        speech.stopListening();
        return;
      }
      if (!preferences.micConsent) {
        speech.setVoiceError('Enable microphone permission in Profile → Account & APK first.');
        return;
      }
      continuousListenRef.current = continuous;
      void speech.startListening({
        language: preferences.preferredLanguage,
        onFinalTranscript: (spokenText) => {
          void handleSendMessage({ text: spokenText, speakReply: true }).then(() => {
            if (continuousListenRef.current && activeTab === 'voice') {
              // User can tap mic again or wait; avoid forced loops if interrupted
            }
          });
        },
      });
    },
    [speech, preferences.micConsent, preferences.preferredLanguage, handleSendMessage, activeTab]
  );

  const handleQuickPrompt = useCallback(
    (prompt: string, options?: { mode?: PersonalityMode; useSearch?: boolean }) => {
      setActiveTab('chat');
      void handleSendMessage({
        text: prompt,
        overrideMode: options?.mode,
        useSearch: options?.useSearch,
      });
    },
    [handleSendMessage]
  );

  const handleApplyAvatar = useCallback(
    async (next: AvatarState) => {
      if (!firebaseUser) return;
      const synced = { ...next, ownerId: firebaseUser.uid };
      setAvatar(synced);
      await saveAvatarState(firebaseUser.uid, synced);
    },
    [firebaseUser]
  );

  const handleSaveFavoriteOutfit = useCallback(
    async (name: string, state: AvatarState) => {
      if (!firebaseUser) return;
      const created = await addSavedOutfit(firebaseUser.uid, name, state);
      setSavedOutfits((prev) => [created, ...prev]);
    },
    [firebaseUser]
  );

  const handleDeleteSavedOutfit = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      await deleteSavedOutfit(firebaseUser.uid, id);
      setSavedOutfits((prev) => prev.filter((o) => o.id !== id));
    },
    [firebaseUser]
  );

  const handleAddMemory = useCallback(
    async (input: {
      category: MemoryCategory;
      title: string;
      content: string;
      importance: 'core' | 'high' | 'normal';
    }) => {
      if (!firebaseUser) return;
      const created = await createMemory(firebaseUser.uid, input);
      setMemories((prev) => [created, ...prev]);
    },
    [firebaseUser]
  );

  const handleUpdateMemory = useCallback(
    async (
      id: string,
      input: {
        category: MemoryCategory;
        title: string;
        content: string;
        importance: 'core' | 'high' | 'normal';
      }
    ) => {
      if (!firebaseUser) return;
      await updateMemory(firebaseUser.uid, id, input);
      setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, ...input } : m)));
    },
    [firebaseUser]
  );

  const handleDeleteMemory = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      await removeMemory(firebaseUser.uid, id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
    },
    [firebaseUser]
  );

  const handleAddReminder = useCallback(
    async (input: {
      title: string;
      dueDate: string;
      timeLabel: string;
      category: ReminderCategory;
    }) => {
      if (!firebaseUser) return;
      const created = await createReminder(firebaseUser.uid, input);
      setReminders((prev) => [created, ...prev]);
    },
    [firebaseUser]
  );

  const handleToggleReminder = useCallback(
    async (id: string, completed: boolean) => {
      if (!firebaseUser) return;
      await toggleReminder(firebaseUser.uid, id, completed);
      setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, completed } : r)));
    },
    [firebaseUser]
  );

  const handleDeleteReminder = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      await deleteReminder(firebaseUser.uid, id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    },
    [firebaseUser]
  );

  const handleUpdateIdentity = useCallback(
    async (updates: { displayName: string; nickname: string; birthday: string }) => {
      if (!firebaseUser) return;
      await updateUserIdentity(firebaseUser.uid, updates);
      setProfile((prev) => ({ ...prev, ...updates }));
    },
    [firebaseUser]
  );

  const handleAcceptSuggestedMemory = useCallback(
    async (mem: SuggestedMemory) => {
      await handleAddMemory(mem);
      setSuggestedMemory(null);
    },
    [handleAddMemory]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center">
        <p className="font-display text-2xl text-[#231B18]">MAYA AI</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return <AuthGate />;
  }

  const activeOutfit =
    OUTFIT_CATALOG.find((o) => o.id === avatar.outfitId) ?? OUTFIT_CATALOG[0];

  return (
    <div className="min-h-screen bg-[#FAF6F2] text-[#231B18] flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#E7DDD4] p-5 justify-between z-30">
        <div>
          <div className="flex items-center gap-3 pb-5 border-b border-[#EFE7DF]">
            <img
              src={activeOutfit.imageUrl}
              alt="Maya"
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-full object-cover object-top border border-[#E7DDD4]"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold leading-none text-[#231B18]">
                MAYA AI
              </p>
              <p className="mt-1 text-xs text-[#6C5F58] truncate">{activeOutfit.name}</p>
            </div>
          </div>

          <nav className="mt-5 space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#8B2D47] text-white'
                      : 'text-[#6C5F58] hover:bg-[#FAF6F2] hover:text-[#231B18]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#EFE7DF]">
          <PWAInstallButton compact />
          <p className="text-xs text-[#6C5F58] truncate">
            {profile.nickname || profile.displayName}
          </p>
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#FAF6F2]/95 backdrop-blur-md border-b border-[#E7DDD4] flex items-center justify-between gap-4">
        <span className="font-display text-lg font-semibold text-[#231B18] whitespace-nowrap shrink-0">
          MAYA AI
        </span>
        <PWAInstallButton compact />
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 px-4 sm:px-6 lg:px-10 pt-5 lg:pt-7 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
        {bootLoading ? (
          <div className="py-20 text-center text-sm text-[#6C5F58]">
            Loading your companion workspace...
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                profile={profile}
                preferences={preferences}
                avatar={avatar}
                conversations={conversations}
                memories={memories}
                reminders={reminders}
                onNavigate={setActiveTab}
                onQuickPrompt={handleQuickPrompt}
                onOpenConversation={(id) => void handleSelectConversation(id)}
              />
            )}

            {activeTab === 'chat' && (
              <ChatView
                conversations={conversations}
                activeConversationId={activeConversationId}
                messages={messages}
                isSending={isSending}
                chatError={chatError}
                avatar={avatar}
                preferences={preferences}
                suggestedMemory={suggestedMemory}
                isSpeaking={speech.isSpeaking}
                activeSpeechMessageId={speech.activeMessageId}
                isListening={speech.isListening}
                onSelectConversation={(id) => void handleSelectConversation(id)}
                onNewConversation={() => void handleNewConversation()}
                onSendMessage={(p) => void handleSendMessage(p)}
                onSpeakMessage={(msg) =>
                  void speech.speak({
                    text: msg.text,
                    voiceMode: msg.emotion || preferences.voiceMode,
                    voiceName: preferences.voiceName,
                    language: msg.language || preferences.preferredLanguage,
                    speed: preferences.voiceSpeed,
                    messageId: msg.id,
                  })
                }
                onStopSpeaking={speech.stopSpeaking}
                onStartVoiceInput={(cb) =>
                  speech.isListening
                    ? speech.stopListening()
                    : void speech.startListening({
                        language: preferences.preferredLanguage,
                        onFinalTranscript: cb,
                      })
                }
                onAcceptMemory={(m) => void handleAcceptSuggestedMemory(m)}
                onDismissMemory={() => setSuggestedMemory(null)}
              />
            )}

            {activeTab === 'voice' && (
              <VoiceView
                avatar={avatar}
                preferences={preferences}
                isListening={speech.isListening}
                isSpeaking={speech.isSpeaking}
                isSynthesizing={speech.isSynthesizing}
                isThinking={isSending}
                transcript={speech.transcript}
                lastReply={voiceLastReply}
                voiceError={speech.voiceError}
                audioSourceLabel={speech.audioSourceLabel}
                onToggleListen={handleToggleVoiceListen}
                onInterrupt={() => {
                  continuousListenRef.current = false;
                  speech.stopSpeaking();
                }}
                onUpdatePreferences={(patch) => void handleUpdatePreferences(patch)}
                onTestVoice={() =>
                  void speech.speak({
                    text:
                      preferences.preferredLanguage === 'english'
                        ? 'Hi, I am Maya. I am right here with you, ready to talk whenever you like.'
                        : preferences.preferredLanguage === 'hindi'
                          ? 'नमस्ते, मैं माया हूँ। मैं हमेशा तुम्हारे साथ हूँ, चलो प्यारी सी बात करते हैं।'
                          : preferences.preferredLanguage === 'nepali'
                            ? 'नमस्ते, म माया हुँ। म सधैं तिम्रो साथमा छु, कुरा गरौं न।'
                            : 'Heyy! Main Maya hoon. Tumse baat karke mujhe hamesha bahut accha lagta hai.',
                    voiceMode: preferences.voiceMode,
                    voiceName: preferences.voiceName,
                    language: preferences.preferredLanguage,
                    speed: preferences.voiceSpeed,
                  })
                }
              />
            )}

            {activeTab === 'memories' && (
              <MemoriesView
                memories={memories}
                reminders={reminders}
                memoryConsent={preferences.memoryConsent}
                onToggleConsent={(enabled) =>
                  void handleUpdatePreferences({ memoryConsent: enabled })
                }
                onAddMemory={handleAddMemory}
                onUpdateMemory={handleUpdateMemory}
                onDeleteMemory={handleDeleteMemory}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onDeleteReminder={handleDeleteReminder}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                profile={profile}
                preferences={preferences}
                avatar={avatar}
                savedOutfits={savedOutfits}
                onApplyAvatar={handleApplyAvatar}
                onSaveFavoriteOutfit={handleSaveFavoriteOutfit}
                onDeleteSavedOutfit={handleDeleteSavedOutfit}
                onUpdatePreferences={handleUpdatePreferences}
                onUpdateIdentity={handleUpdateIdentity}
                onSignOut={() => void signOut(auth)}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7DDD4] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#8B2D47]' : 'text-[#6C5F58]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
