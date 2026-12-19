import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  LogOut,
  RotateCcw,
  Shirt,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  ACCESSORIES,
  BACKGROUNDS,
  COLOR_TINTS,
  DEFAULT_AVATAR,
  DOWNLOADABLE_PACKS,
  HAIRSTYLES,
  LANGUAGES,
  OUTFIT_CATALOG,
  OUTFIT_CATEGORIES,
  PERSONALITY_MODES,
  POSES,
} from '../data/catalog';
import {
  AssistantPreferences,
  AvatarState,
  LanguageCode,
  OutfitCategory,
  PersonalityMode,
  SavedOutfit,
  UserProfile,
} from '../types/maya';
import { MayaAvatarStage } from './MayaAvatarStage';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  preferences: AssistantPreferences;
  avatar: AvatarState;
  savedOutfits: SavedOutfit[];
  onApplyAvatar: (next: AvatarState) => Promise<void>;
  onSaveFavoriteOutfit: (name: string, state: AvatarState) => Promise<void>;
  onDeleteSavedOutfit: (id: string) => Promise<void>;
  onUpdatePreferences: (patch: Partial<AssistantPreferences>) => Promise<void>;
  onUpdateIdentity: (updates: {
    displayName: string;
    nickname: string;
    birthday: string;
  }) => Promise<void>;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  preferences,
  avatar,
  savedOutfits,
  onApplyAvatar,
  onSaveFavoriteOutfit,
  onDeleteSavedOutfit,
  onUpdatePreferences,
  onUpdateIdentity,
  onSignOut,
}) => {
  const [section, setSection] = useState<'wardrobe' | 'personality' | 'account'>('wardrobe');
  const [category, setCategory] = useState<OutfitCategory | 'all'>('all');
  const [previewAvatar, setPreviewAvatar] = useState<AvatarState>(avatar);
  const [presetName, setPresetName] = useState('');
  const [applyNotice, setApplyNotice] = useState<string | null>(null);

  // Account fields
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [nickname, setNickname] = useState(profile.nickname || '');
  const [birthday, setBirthday] = useState(profile.birthday || '');
  const [accountSaved, setAccountSaved] = useState(false);

  useEffect(() => {
    setPreviewAvatar(avatar);
  }, [avatar]);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setNickname(profile.nickname || '');
    setBirthday(profile.birthday || '');
  }, [profile]);

  const hasUnsavedPreview =
    previewAvatar.outfitId !== avatar.outfitId ||
    previewAvatar.colorTint !== avatar.colorTint ||
    previewAvatar.hairstyle !== avatar.hairstyle ||
    previewAvatar.accessory !== avatar.accessory ||
    previewAvatar.background !== avatar.background ||
    previewAvatar.pose !== avatar.pose;

  const filteredOutfits =
    category === 'all'
      ? OUTFIT_CATALOG
      : OUTFIT_CATALOG.filter((o) => o.category === category);

  const activeOutfit =
    OUTFIT_CATALOG.find((o) => o.id === previewAvatar.outfitId) ?? OUTFIT_CATALOG[0];

  const handleApply = async () => {
    await onApplyAvatar(previewAvatar);
    setApplyNotice('Maya’s appearance updated and saved.');
    setTimeout(() => setApplyNotice(null), 2600);
  };

  const handleReset = async () => {
    const resetState: AvatarState = { ...DEFAULT_AVATAR, ownerId: avatar.ownerId };
    setPreviewAvatar(resetState);
    await onApplyAvatar(resetState);
    setApplyNotice('Restored Maya’s default portrait.');
    setTimeout(() => setApplyNotice(null), 2600);
  };

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = presetName.trim() || activeOutfit.name;
    await onSaveFavoriteOutfit(label, previewAvatar);
    setPresetName('');
    setApplyNotice(`Saved "${label}" to Favorites.`);
    setTimeout(() => setApplyNotice(null), 2600);
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateIdentity({
      displayName: displayName.trim() || profile.displayName,
      nickname: nickname.trim(),
      birthday: birthday.trim(),
    });
    setAccountSaved(true);
    setTimeout(() => setAccountSaved(false), 2400);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231B18]">
            Maya Profile &amp; Wardrobe
          </h1>
          <p className="mt-1 text-sm text-[#6C5F58]">
            Customize Maya’s outfits, style, personality, voice, and privacy settings.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F2EAE2] self-start overflow-x-auto max-w-full">
          {(
            [
              { id: 'wardrobe', label: 'Outfits' },
              { id: 'personality', label: 'Persona & Voice' },
              { id: 'account', label: 'Account & APK' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === tab.id
                  ? 'bg-white text-[#231B18]'
                  : 'text-[#6C5F58] hover:text-[#231B18]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'wardrobe' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Preview Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 bg-white border border-[#E7DDD4] rounded-3xl p-5 space-y-4">
            <MayaAvatarStage
              avatar={previewAvatar}
              aspect="portrait"
              caption={activeOutfit.name}
              subCaption={
                hasUnsavedPreview
                  ? 'Previewing changes — tap Apply Look'
                  : 'Currently active across app'
              }
            />

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => void handleApply()}
                disabled={!hasUnsavedPreview}
                className="flex-1 min-h-[44px] rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] disabled:opacity-45 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>{hasUnsavedPreview ? 'Apply Look' : 'Active'}</span>
              </button>
              <button
                onClick={() => void handleReset()}
                title="Reset to default appearance"
                className="min-h-[44px] px-3.5 rounded-xl border border-[#E7DDD4] bg-[#FAF6F2] text-xs font-medium text-[#231B18] hover:bg-[#F2EAE2] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {applyNotice && (
              <p className="text-xs font-medium text-[#8B2D47] text-center">{applyNotice}</p>
            )}

            <form onSubmit={handleSavePreset} className="pt-3 border-t border-[#EFE7DF] flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Save preset name (e.g. Date Night)"
                maxLength={60}
                className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-xs text-[#231B18]"
              />
              <button
                type="submit"
                className="min-h-[40px] px-3.5 rounded-xl bg-[#231B18] text-white text-xs font-medium hover:bg-[#3A2E2A] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
            </form>
          </div>

          {/* Customization Controls */}
          <div className="lg:col-span-7 space-y-6">
            {/* Outfit Collection */}
            <div className="bg-white border border-[#E7DDD4] rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shirt className="h-4 w-4 text-[#8B2D47]" />
                <h2 className="font-display text-lg font-semibold text-[#231B18]">
                  Outfit Collection
                </h2>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {OUTFIT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      category === cat.id
                        ? 'bg-[#8B2D47] text-white'
                        : 'bg-[#FAF6F2] border border-[#E7DDD4] text-[#6C5F58] hover:text-[#231B18]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredOutfits.map((outfit) => {
                  const selected = previewAvatar.outfitId === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      onClick={() =>
                        setPreviewAvatar((prev) => ({
                          ...prev,
                          outfitId: outfit.id,
                          colorTint: outfit.defaultColorTint,
                          background: outfit.defaultBackground,
                        }))
                      }
                      className={`group overflow-hidden rounded-2xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#8B2D47] ring-1 ring-[#8B2D47]'
                          : 'border-[#E7DDD4] hover:border-[#8B2D47]/50'
                      }`}
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#F2EAE2]">
                        <img
                          src={outfit.imageUrl}
                          alt={outfit.name}
                          referrerPolicy="no-referrer"
                          style={{ filter: outfit.filterPreset }}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2.5 bg-white">
                        <p className="text-xs font-semibold text-[#231B18] truncate">
                          {outfit.name}
                        </p>
                        <p className="text-[11px] text-[#6C5F58] capitalize truncate">
                          {outfit.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color, Hairstyle, Accessory, Background, Pose */}
            <div className="bg-white border border-[#E7DDD4] rounded-3xl p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-[#231B18] mb-2.5">Outfit Color Tone</h3>
                <div className="flex flex-wrap gap-2">
                  {COLOR_TINTS.map((tint) => {
                    const active = previewAvatar.colorTint === tint.id;
                    return (
                      <button
                        key={tint.id}
                        onClick={() =>
                          setPreviewAvatar((prev) => ({ ...prev, colorTint: tint.id }))
                        }
                        className={`inline-flex items-center gap-2 min-h-[38px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                          active
                            ? 'bg-[#F6EBEF] border-[#8B2D47] text-[#231B18]'
                            : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#6C5F58]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: tint.swatch }}
                        />
                        <span>{tint.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#231B18] mb-2.5">Hairstyle Framing</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {HAIRSTYLES.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setPreviewAvatar((prev) => ({ ...prev, hairstyle: h.id }))}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                        previewAvatar.hairstyle === h.id
                          ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                          : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#231B18] mb-2.5">Accessories &amp; Frame</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ACCESSORIES.map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => setPreviewAvatar((prev) => ({ ...prev, accessory: acc.id }))}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                        previewAvatar.accessory === acc.id
                          ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                          : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                      }`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#231B18] mb-2.5">Background Scene</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setPreviewAvatar((prev) => ({ ...prev, background: bg.id }))}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium truncate cursor-pointer ${
                        previewAvatar.background === bg.id
                          ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                          : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#231B18] mb-2.5">Avatar Pose</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {POSES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPreviewAvatar((prev) => ({ ...prev, pose: p.id }))}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                        previewAvatar.pose === p.id
                          ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                          : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Saved Favorite Outfits */}
            <div className="bg-white border border-[#E7DDD4] rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[#231B18] mb-3">
                Saved Favorite Outfits ({savedOutfits.length})
              </h2>
              {savedOutfits.length === 0 ? (
                <p className="text-xs text-[#6C5F58]">
                  Style Maya above and tap Save to bookmark your favorite looks.
                </p>
              ) : (
                <div className="divide-y divide-[#EFE7DF]">
                  {savedOutfits.map((saved) => {
                    const outfitInfo =
                      OUTFIT_CATALOG.find((o) => o.id === saved.outfitId) ?? OUTFIT_CATALOG[0];
                    return (
                      <div
                        key={saved.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <button
                          onClick={() =>
                            setPreviewAvatar({
                              ownerId: avatar.ownerId,
                              outfitId: saved.outfitId,
                              colorTint: saved.colorTint,
                              hairstyle: saved.hairstyle,
                              accessory: saved.accessory,
                              background: saved.background,
                              pose: saved.pose,
                            })
                          }
                          className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <img
                            src={outfitInfo.imageUrl}
                            alt={saved.name}
                            className="h-11 w-9 rounded-lg object-cover object-top shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#231B18] truncate">
                              {saved.name}
                            </p>
                            <p className="text-xs text-[#6C5F58] truncate">
                              {outfitInfo.name} · Tap to preview
                            </p>
                          </div>
                        </button>
                        <button
                          onClick={() => void onDeleteSavedOutfit(saved.id)}
                          aria-label={`Delete ${saved.name}`}
                          className="h-9 w-9 flex items-center justify-center rounded-lg text-[#6C5F58] hover:bg-[#FDF2F4] hover:text-[#8B2D47] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Downloadable future packs */}
            <div className="bg-white border border-[#E7DDD4] rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-[#231B18] mb-3">
                Downloadable Collections
              </h2>
              <div className="divide-y divide-[#EFE7DF]">
                {DOWNLOADABLE_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#231B18]">{pack.name}</p>
                      <p className="text-xs text-[#6C5F58]">{pack.items}</p>
                    </div>
                    <span className="text-xs font-medium text-[#6C5F58] whitespace-nowrap">
                      {pack.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'personality' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E7DDD4] rounded-3xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#231B18]">
              Personality Modes
            </h2>
            <p className="mt-1 text-xs text-[#6C5F58]">
              Choose how Maya responds emotionally and practically across Chat and Voice.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PERSONALITY_MODES.map((m) => {
                const active = preferences.personalityMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() =>
                      void onUpdatePreferences({ personalityMode: m.id as PersonalityMode })
                    }
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                        : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18] hover:border-[#8B2D47]/50'
                    }`}
                  >
                    <p className="text-sm font-semibold">{m.label}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-white/85' : 'text-[#6C5F58]'
                      }`}
                    >
                      {m.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231B18]">
              Primary Language
            </h2>
            <div className="space-y-2.5">
              {LANGUAGES.map((lang) => {
                const active = preferences.preferredLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    onClick={() =>
                      void onUpdatePreferences({ preferredLanguage: lang.id as LanguageCode })
                    }
                    className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F6EBEF] border-[#8B2D47] text-[#231B18]'
                        : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18] hover:border-[#8B2D47]/40'
                    }`}
                  >
                    <p className="text-sm font-semibold">{lang.label}</p>
                    <p className="text-xs text-[#6C5F58] mt-0.5">{lang.sample}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {section === 'account' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAccountSubmit}
            className="lg:col-span-6 bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#231B18]">
              Your Details
            </h2>
            <p className="text-xs text-[#6C5F58]">
              Signed in as {profile.email}
            </p>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">
                What should Maya call you? (Nickname)
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g., Baby, Jaan, Aarav"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6C5F58] mb-1">
                Birthday
              </label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18]"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-[#8B2D47] text-white text-sm font-semibold hover:bg-[#722138] cursor-pointer"
              >
                Save Profile
              </button>
              {accountSaved && (
                <span className="text-xs font-medium text-[#8B2D47]">Saved</span>
              )}
            </div>

            <div className="pt-5 border-t border-[#EFE7DF] space-y-3">
              <h3 className="text-xs font-semibold text-[#231B18]">Permissions</h3>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-[#6C5F58]">Long-term memory personalization</span>
                <input
                  type="checkbox"
                  checked={preferences.memoryConsent}
                  onChange={(e) =>
                    void onUpdatePreferences({ memoryConsent: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#8B2D47]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-[#6C5F58]">Voice microphone interactions</span>
                <input
                  type="checkbox"
                  checked={preferences.micConsent}
                  onChange={(e) =>
                    void onUpdatePreferences({ micConsent: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#8B2D47]"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-[#EFE7DF]">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl border border-[#E7DDD4] text-sm font-medium text-[#231B18] hover:bg-[#FAF6F2] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </form>

          {/* Mobile Install & Honest Android APK/AAB Guide */}
          <div className="lg:col-span-6 bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#8B2D47]" />
              <h2 className="font-display text-xl font-semibold text-[#231B18]">
                Mobile App &amp; Android Build
              </h2>
            </div>

            <p className="text-sm text-[#6C5F58] leading-relaxed">
              Install <strong className="text-[#231B18]">MAYA AI</strong> immediately on Android
              or iPhone as a standalone mobile app using the button below, or compile native{' '}
              <code className="text-xs bg-[#FAF6F2] px-1.5 py-0.5 rounded">.apk</code> and{' '}
              <code className="text-xs bg-[#FAF6F2] px-1.5 py-0.5 rounded">.aab</code> binaries
              from the included Capacitor project.
            </p>

            <PWAInstallButton />

            <div className="pt-4 border-t border-[#EFE7DF] space-y-2 text-xs text-[#6C5F58] leading-relaxed">
              <p className="font-semibold text-[#231B18]">
                Android APK &amp; AAB Status
              </p>
              <p>
                This cloud preview container does not include Java, Gradle, or the Android SDK,
                so binary APK/AAB compilation cannot run directly inside this environment.
              </p>
              <p>
                Your repository includes <code className="bg-[#FAF6F2] px-1 rounded">capacitor.config.ts</code>{' '}
                (appId <code className="bg-[#FAF6F2] px-1 rounded">ai.maya.companion</code>, name{' '}
                <code className="bg-[#FAF6F2] px-1 rounded">MAYA AI</code>) and a ready-to-run
                GitHub Actions workflow at{' '}
                <code className="bg-[#FAF6F2] px-1 rounded">.github/workflows/android-build.yml</code>{' '}
                that compiles <code className="bg-[#FAF6F2] px-1 rounded">maya-ai-debug.apk</code>{' '}
                and <code className="bg-[#FAF6F2] px-1 rounded">maya-ai-release.aab</code> into{' '}
                <code className="bg-[#FAF6F2] px-1 rounded">build-output/</code>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
