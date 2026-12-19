export type NavTab = 'home' | 'chat' | 'voice' | 'memories' | 'profile';

export type LanguageCode = 'hinglish' | 'english' | 'hindi' | 'nepali';

export type PersonalityMode =
  | 'girlfriend'
  | 'best_friend'
  | 'assistant'
  | 'study_partner'
  | 'emotional_support'
  | 'gaming_companion';

export type VoiceMode =
  | 'romantic'
  | 'happy'
  | 'sad'
  | 'caring'
  | 'playful'
  | 'sleepy'
  | 'serious'
  | 'excited';

export type FemaleVoiceName = 'Kore' | 'Zephyr' | 'Aoede' | 'Leda';

export type OutfitCategory =
  | 'casual'
  | 'traditional'
  | 'western'
  | 'party'
  | 'winter'
  | 'professional'
  | 'cute'
  | 'special';

export type MemoryCategory =
  | 'identity'
  | 'birthday'
  | 'favorites'
  | 'preferences'
  | 'people'
  | 'goals'
  | 'milestones'
  | 'projects'
  | 'moments';

export type ReminderCategory = 'personal' | 'work' | 'study' | 'special';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  nickname?: string;
  birthday?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AssistantPreferences {
  ownerId: string;
  preferredLanguage: LanguageCode;
  personalityMode: PersonalityMode;
  voiceMode: VoiceMode;
  voiceSpeed: number;
  voiceAutoSpeak: boolean;
  voiceName: FemaleVoiceName;
  memoryConsent: boolean;
  micConsent: boolean;
  updatedAt?: unknown;
}

export interface AvatarState {
  ownerId: string;
  outfitId: string;
  colorTint: string;
  hairstyle: string;
  accessory: string;
  background: string;
  pose: string;
  updatedAt?: unknown;
}

export interface SavedOutfit {
  id: string;
  ownerId: string;
  name: string;
  outfitId: string;
  colorTint: string;
  hairstyle: string;
  accessory: string;
  background: string;
  pose: string;
  createdAt?: unknown;
}

export interface MemoryItem {
  id: string;
  ownerId: string;
  category: MemoryCategory;
  title: string;
  content: string;
  importance: 'core' | 'high' | 'normal';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SuggestedMemory {
  category: MemoryCategory;
  title: string;
  content: string;
  importance: 'core' | 'high' | 'normal';
}

export interface ConversationThread {
  id: string;
  ownerId: string;
  title: string;
  mode: PersonalityMode;
  lastMessagePreview: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatSource {
  url: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  ownerId: string;
  conversationId: string;
  role: 'user' | 'model';
  text: string;
  language: LanguageCode;
  emotion: VoiceMode;
  hasAttachment: boolean;
  attachmentLabel?: string;
  sources?: ChatSource[];
  usedSearch?: boolean;
  imagePreviewUrl?: string;
  createdAt?: unknown;
}

export interface ReminderItem {
  id: string;
  ownerId: string;
  title: string;
  dueDate: string;
  timeLabel: string;
  completed: boolean;
  category: ReminderCategory;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OutfitOption {
  id: string;
  name: string;
  category: OutfitCategory;
  subtitle: string;
  imageUrl: string;
  defaultColorTint: string;
  defaultBackground: string;
  packId: string;
  filterPreset: string;
  accentHex: string;
}
