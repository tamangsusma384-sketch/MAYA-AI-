import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AssistantPreferences,
  AvatarState,
  ChatMessage,
  ConversationThread,
  MemoryCategory,
  MemoryItem,
  PersonalityMode,
  ReminderCategory,
  ReminderItem,
  SavedOutfit,
  UserProfile,
} from '../types/maya';
import { DEFAULT_AVATAR, DEFAULT_PREFERENCES } from '../data/catalog';

function cleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
}

export async function ensureUserWorkspace(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
}): Promise<{
  profile: UserProfile;
  preferences: AssistantPreferences;
  avatar: AvatarState;
}> {
  const userPath = `users/${user.uid}`;
  const prefPath = `users/${user.uid}/preferences/main`;
  const avatarPath = `users/${user.uid}/avatar/current`;

  let profile: UserProfile;
  try {
    const snap = await getDoc(doc(db, userPath));
    if (snap.exists()) {
      profile = snap.data() as UserProfile;
    } else {
      profile = {
        uid: user.uid,
        displayName: (user.displayName || 'Friend').slice(0, 100),
        email: (user.email || 'user@example.com').slice(0, 200),
      };
      await setDoc(doc(db, userPath), {
        uid: profile.uid,
        displayName: profile.displayName,
        email: profile.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  let preferences: AssistantPreferences;
  try {
    const snap = await getDoc(doc(db, prefPath));
    if (snap.exists()) {
      preferences = snap.data() as AssistantPreferences;
    } else {
      preferences = { ...DEFAULT_PREFERENCES, ownerId: user.uid };
      await setDoc(doc(db, prefPath), {
        ownerId: user.uid,
        preferredLanguage: preferences.preferredLanguage,
        personalityMode: preferences.personalityMode,
        voiceMode: preferences.voiceMode,
        voiceSpeed: preferences.voiceSpeed,
        voiceAutoSpeak: preferences.voiceAutoSpeak,
        voiceName: preferences.voiceName,
        memoryConsent: preferences.memoryConsent,
        micConsent: preferences.micConsent,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, prefPath);
  }

  let avatar: AvatarState;
  try {
    const snap = await getDoc(doc(db, avatarPath));
    if (snap.exists()) {
      avatar = snap.data() as AvatarState;
    } else {
      avatar = { ...DEFAULT_AVATAR, ownerId: user.uid };
      await setDoc(doc(db, avatarPath), {
        ownerId: user.uid,
        outfitId: avatar.outfitId,
        colorTint: avatar.colorTint,
        hairstyle: avatar.hairstyle,
        accessory: avatar.accessory,
        background: avatar.background,
        pose: avatar.pose,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, avatarPath);
  }

  return { profile, preferences, avatar };
}

export async function updateUserIdentity(
  uid: string,
  updates: { displayName: string; nickname?: string; birthday?: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      displayName: updates.displayName.trim().slice(0, 100) || 'Friend',
      updatedAt: serverTimestamp(),
    };
    if (updates.nickname !== undefined) {
      payload.nickname = updates.nickname.trim().slice(0, 60);
    }
    if (updates.birthday !== undefined) {
      payload.birthday = updates.birthday.trim().slice(0, 32);
    }
    await updateDoc(doc(db, path), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function savePreferences(
  uid: string,
  prefs: AssistantPreferences
): Promise<void> {
  const path = `users/${uid}/preferences/main`;
  try {
    await updateDoc(doc(db, path), {
      preferredLanguage: prefs.preferredLanguage,
      personalityMode: prefs.personalityMode,
      voiceMode: prefs.voiceMode,
      voiceSpeed: Math.min(1.4, Math.max(0.7, Number(prefs.voiceSpeed) || 1)),
      voiceAutoSpeak: Boolean(prefs.voiceAutoSpeak),
      voiceName: prefs.voiceName,
      memoryConsent: Boolean(prefs.memoryConsent),
      micConsent: Boolean(prefs.micConsent),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveAvatarState(
  uid: string,
  avatar: AvatarState
): Promise<void> {
  const path = `users/${uid}/avatar/current`;
  try {
    await setDoc(doc(db, path), {
      ownerId: uid,
      outfitId: avatar.outfitId.slice(0, 64),
      colorTint: avatar.colorTint.slice(0, 40),
      hairstyle: avatar.hairstyle.slice(0, 40),
      accessory: avatar.accessory.slice(0, 40),
      background: avatar.background.slice(0, 40),
      pose: avatar.pose.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchSavedOutfits(uid: string): Promise<SavedOutfit[]> {
  const path = `users/${uid}/savedOutfits`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedOutfit, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addSavedOutfit(
  uid: string,
  name: string,
  avatar: AvatarState
): Promise<SavedOutfit> {
  const id = cleanId('look');
  const path = `users/${uid}/savedOutfits/${id}`;
  const item = {
    ownerId: uid,
    name: name.trim().slice(0, 60) || 'Favorite Look',
    outfitId: avatar.outfitId,
    colorTint: avatar.colorTint,
    hairstyle: avatar.hairstyle,
    accessory: avatar.accessory,
    background: avatar.background,
    pose: avatar.pose,
  };
  try {
    await setDoc(doc(db, path), { ...item, createdAt: serverTimestamp() });
    return { id, ...item };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteSavedOutfit(uid: string, savedId: string): Promise<void> {
  const path = `users/${uid}/savedOutfits/${savedId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchMemories(uid: string): Promise<MemoryItem[]> {
  const path = `users/${uid}/memories`;
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemoryItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createMemory(
  uid: string,
  input: {
    category: MemoryCategory;
    title: string;
    content: string;
    importance: 'core' | 'high' | 'normal';
  }
): Promise<MemoryItem> {
  const id = cleanId('mem');
  const path = `users/${uid}/memories/${id}`;
  const payload = {
    ownerId: uid,
    category: input.category,
    title: input.title.trim().slice(0, 80),
    content: input.content.trim().slice(0, 500),
    importance: input.importance,
  };
  try {
    await setDoc(doc(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateMemory(
  uid: string,
  memoryId: string,
  input: {
    category: MemoryCategory;
    title: string;
    content: string;
    importance: 'core' | 'high' | 'normal';
  }
): Promise<void> {
  const path = `users/${uid}/memories/${memoryId}`;
  try {
    await updateDoc(doc(db, path), {
      category: input.category,
      title: input.title.trim().slice(0, 80),
      content: input.content.trim().slice(0, 500),
      importance: input.importance,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeMemory(uid: string, memoryId: string): Promise<void> {
  const path = `users/${uid}/memories/${memoryId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchConversations(uid: string): Promise<ConversationThread[]> {
  const path = `users/${uid}/conversations`;
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ConversationThread, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createConversation(
  uid: string,
  title: string,
  mode: PersonalityMode
): Promise<ConversationThread> {
  const id = cleanId('conv');
  const path = `users/${uid}/conversations/${id}`;
  const payload = {
    ownerId: uid,
    title: title.trim().slice(0, 100) || 'Conversation with Maya',
    mode,
    lastMessagePreview: '',
  };
  try {
    await setDoc(doc(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateConversationPreview(
  uid: string,
  conversationId: string,
  preview: string,
  mode: PersonalityMode
): Promise<void> {
  const path = `users/${uid}/conversations/${conversationId}`;
  try {
    await updateDoc(doc(db, path), {
      lastMessagePreview: preview.trim().slice(0, 180),
      mode,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchMessages(
  uid: string,
  conversationId: string
): Promise<ChatMessage[]> {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ChatMessage, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function appendMessage(
  uid: string,
  conversationId: string,
  msg: Omit<ChatMessage, 'id' | 'ownerId' | 'conversationId' | 'createdAt' | 'sources' | 'usedSearch' | 'imagePreviewUrl'>
): Promise<ChatMessage> {
  const id = cleanId('msg');
  const path = `users/${uid}/conversations/${conversationId}/messages/${id}`;
  const docPayload: Record<string, unknown> = {
    ownerId: uid,
    conversationId,
    role: msg.role,
    text: msg.text.trim().slice(0, 6000) || ' ',
    language: msg.language,
    emotion: msg.emotion,
    hasAttachment: Boolean(msg.hasAttachment),
    createdAt: serverTimestamp(),
  };
  if (msg.attachmentLabel) {
    docPayload.attachmentLabel = msg.attachmentLabel.slice(0, 120);
  }
  try {
    await setDoc(doc(db, path), docPayload);
    return {
      id,
      ownerId: uid,
      conversationId,
      role: msg.role,
      text: msg.text.trim().slice(0, 6000),
      language: msg.language,
      emotion: msg.emotion,
      hasAttachment: Boolean(msg.hasAttachment),
      attachmentLabel: msg.attachmentLabel,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchReminders(uid: string): Promise<ReminderItem[]> {
  const path = `users/${uid}/reminders`;
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReminderItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createReminder(
  uid: string,
  input: {
    title: string;
    dueDate: string;
    timeLabel: string;
    category: ReminderCategory;
  }
): Promise<ReminderItem> {
  const id = cleanId('rem');
  const path = `users/${uid}/reminders/${id}`;
  const payload = {
    ownerId: uid,
    title: input.title.trim().slice(0, 120),
    dueDate: input.dueDate.trim().slice(0, 32),
    timeLabel: input.timeLabel.trim().slice(0, 24),
    completed: false,
    category: input.category,
  };
  try {
    await setDoc(doc(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...payload };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleReminder(
  uid: string,
  reminderId: string,
  completed: boolean
): Promise<void> {
  const path = `users/${uid}/reminders/${reminderId}`;
  try {
    await updateDoc(doc(db, path), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteReminder(uid: string, reminderId: string): Promise<void> {
  const path = `users/${uid}/reminders/${reminderId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export { addDoc };
