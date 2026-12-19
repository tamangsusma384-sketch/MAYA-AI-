import {
  AssistantPreferences,
  AvatarState,
  FemaleVoiceName,
  LanguageCode,
  MemoryCategory,
  OutfitCategory,
  OutfitOption,
  PersonalityMode,
  VoiceMode,
} from '../types/maya';

export const MAYA_PORTRAITS = {
  defaultStudio: '/src/assets/images/maya_default_portrait_1797666129319.jpg',
  casual: '/src/assets/images/maya_casual_outfit_1797666132371.jpg',
  traditional: '/src/assets/images/maya_traditional_outfit_1797666128696.jpg',
  western: '/src/assets/images/maya_western_outfit_1797666132531.jpg',
  party: '/src/assets/images/maya_party_outfit_1797666132443.jpg',
  winter: '/src/assets/images/maya_winter_outfit_1797666132260.jpg',
};

export const OUTFIT_CATEGORIES: Array<{ id: OutfitCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Looks' },
  { id: 'casual', label: 'Casual' },
  { id: 'traditional', label: 'Traditional' },
  { id: 'western', label: 'Western' },
  { id: 'party', label: 'Party' },
  { id: 'winter', label: 'Winter' },
  { id: 'professional', label: 'Professional' },
  { id: 'cute', label: 'Cute' },
  { id: 'special', label: 'Special' },
];

export const OUTFIT_CATALOG: OutfitOption[] = [
  {
    id: 'ivory_signature',
    name: 'Morning Ivory Knit',
    category: 'cute',
    subtitle: 'Soft sunlit default studio look',
    imageUrl: MAYA_PORTRAITS.defaultStudio,
    defaultColorTint: 'natural',
    defaultBackground: 'studio_cream',
    packId: 'core',
    filterPreset: 'brightness(1.02) saturate(1.0)',
    accentHex: '#C5A894',
  },
  {
    id: 'sage_casual',
    name: 'Sage Garden Cardigan',
    category: 'casual',
    subtitle: 'Relaxed cotton knit for cozy chats',
    imageUrl: MAYA_PORTRAITS.casual,
    defaultColorTint: 'natural',
    defaultBackground: 'garden_morning',
    packId: 'core',
    filterPreset: 'brightness(1.03) saturate(1.02)',
    accentHex: '#6F8B74',
  },
  {
    id: 'rose_chanderi',
    name: 'Dusty Rose Chanderi',
    category: 'traditional',
    subtitle: 'Embroidered Indian kurta & jhumkas',
    imageUrl: MAYA_PORTRAITS.traditional,
    defaultColorTint: 'rose_gold',
    defaultBackground: 'sunset_terrace',
    packId: 'core',
    filterPreset: 'contrast(1.02) saturate(1.08)',
    accentHex: '#9E4B63',
  },
  {
    id: 'sand_blazer',
    name: 'Cafe Linen Blazer',
    category: 'western',
    subtitle: 'Tailored beige blazer & espresso top',
    imageUrl: MAYA_PORTRAITS.western,
    defaultColorTint: 'warm_amber',
    defaultBackground: 'cafe_golden',
    packId: 'core',
    filterPreset: 'contrast(1.03) saturate(1.02)',
    accentHex: '#A68362',
  },
  {
    id: 'burgundy_satin',
    name: 'Midnight Burgundy Satin',
    category: 'party',
    subtitle: 'Evening rooftop dinner silhouette',
    imageUrl: MAYA_PORTRAITS.party,
    defaultColorTint: 'wine_glow',
    defaultBackground: 'rooftop_night',
    packId: 'core',
    filterPreset: 'contrast(1.06) saturate(1.06)',
    accentHex: '#7A233A',
  },
  {
    id: 'camel_winter',
    name: 'Camel Coat & Scarf',
    category: 'winter',
    subtitle: 'Chunky ivory knit for chilly mornings',
    imageUrl: MAYA_PORTRAITS.winter,
    defaultColorTint: 'soft_cool',
    defaultBackground: 'winter_park',
    packId: 'core',
    filterPreset: 'brightness(1.02) saturate(0.95)',
    accentHex: '#B68E68',
  },
  {
    id: 'executive_slate',
    name: 'Executive Study Look',
    category: 'professional',
    subtitle: 'Focused tailoring for work & coding',
    imageUrl: MAYA_PORTRAITS.western,
    defaultColorTint: 'soft_cool',
    defaultBackground: 'minimal_slate',
    packId: 'core',
    filterPreset: 'contrast(1.05) saturate(0.84)',
    accentHex: '#4E5D6C',
  },
  {
    id: 'festive_gold',
    name: 'Festive Zari Edition',
    category: 'special',
    subtitle: 'Celebrations, birthdays & anniversaries',
    imageUrl: MAYA_PORTRAITS.traditional,
    defaultColorTint: 'warm_amber',
    defaultBackground: 'candlelight_gold',
    packId: 'core',
    filterPreset: 'brightness(1.04) contrast(1.04) saturate(1.16)',
    accentHex: '#B8843F',
  },
  {
    id: 'pastel_weekend',
    name: 'Soft Blush Homebody',
    category: 'cute',
    subtitle: 'Playful Sunday coffee aesthetic',
    imageUrl: MAYA_PORTRAITS.casual,
    defaultColorTint: 'rose_gold',
    defaultBackground: 'rose_linen',
    packId: 'core',
    filterPreset: 'brightness(1.04) sepia(0.08) saturate(1.08)',
    accentHex: '#C17F8F',
  },
  {
    id: 'gala_velvet',
    name: 'Velvet Anniversary',
    category: 'special',
    subtitle: 'Candlelit date-night signature edition',
    imageUrl: MAYA_PORTRAITS.party,
    defaultColorTint: 'rose_gold',
    defaultBackground: 'rooftop_night',
    packId: 'core',
    filterPreset: 'contrast(1.08) brightness(0.98) saturate(1.14)',
    accentHex: '#8E2A48',
  },
];

export const COLOR_TINTS = [
  { id: 'natural', label: 'Natural', swatch: '#D6B9A5', cssFilter: '' },
  { id: 'rose_gold', label: 'Rose Gold', swatch: '#C97A8F', cssFilter: 'sepia(0.12) hue-rotate(-14deg) saturate(1.1)' },
  { id: 'warm_amber', label: 'Warm Amber', swatch: '#CC9A5A', cssFilter: 'sepia(0.18) saturate(1.12) brightness(1.02)' },
  { id: 'wine_glow', label: 'Wine Tint', swatch: '#862E46', cssFilter: 'contrast(1.06) hue-rotate(-22deg) saturate(1.08)' },
  { id: 'soft_cool', label: 'Cool Mist', swatch: '#8FA3B3', cssFilter: 'saturate(0.82) brightness(1.02) hue-rotate(8deg)' },
  { id: 'monochrome', label: 'Film Mono', swatch: '#5B5653', cssFilter: 'grayscale(0.82) contrast(1.08)' },
];

export const HAIRSTYLES = [
  { id: 'natural_waves', label: 'Natural Waves', cropOrigin: '50% 24%', extraFilter: '' },
  { id: 'soft_glow', label: 'Silky Blowout', cropOrigin: '50% 22%', extraFilter: 'contrast(1.04) brightness(1.03)' },
  { id: 'close_frame', label: 'Soft Side Part', cropOrigin: '46% 22%', extraFilter: '' },
  { id: 'editorial_bun', label: 'Evening Updo', cropOrigin: '52% 20%', extraFilter: 'saturate(1.05)' },
];

export const ACCESSORIES = [
  { id: 'default_gold', label: 'Dainty Gold', badge: 'Gold Jewelry', ringClass: 'ring-amber-200/70' },
  { id: 'pearl_glow', label: 'Pearl Accents', badge: 'Pearl Trim', ringClass: 'ring-stone-200/90' },
  { id: 'rose_locket', label: 'Rose Pendant', badge: 'Rose Frame', ringClass: 'ring-rose-300/80' },
  { id: 'minimal', label: 'Minimal Bare', badge: 'Clean Frame', ringClass: 'ring-transparent' },
];

export const BACKGROUNDS = [
  { id: 'studio_cream', label: 'Sunlit Studio', wrapperClass: 'from-[#F6EFE8] via-[#EFE3D8] to-[#E6D4C5]', scrimClass: 'from-[#2A1B16]/75 via-[#2A1B16]/15 to-transparent' },
  { id: 'sunset_terrace', label: 'Sunset Terrace', wrapperClass: 'from-[#F4D9C7] via-[#DEAC98] to-[#7D4353]', scrimClass: 'from-[#2A1019]/80 via-[#2A1019]/20 to-transparent' },
  { id: 'garden_morning', label: 'Morning Garden', wrapperClass: 'from-[#E8EFE7] via-[#CFE0CD] to-[#90AA91]', scrimClass: 'from-[#18261B]/78 via-[#18261B]/18 to-transparent' },
  { id: 'cafe_golden', label: 'Golden Cafe', wrapperClass: 'from-[#F2E2CC] via-[#D8B48B] to-[#6B4A34]', scrimClass: 'from-[#26170E]/80 via-[#26170E]/22 to-transparent' },
  { id: 'rooftop_night', label: 'Candlelight Rooftop', wrapperClass: 'from-[#351B27] via-[#211520] to-[#120D14]', scrimClass: 'from-[#0E070B]/85 via-[#0E070B]/28 to-transparent' },
  { id: 'winter_park', label: 'Winter Mist', wrapperClass: 'from-[#EBF0F2] via-[#CFD9DF] to-[#94A5B0]', scrimClass: 'from-[#1B252C]/78 via-[#1B252C]/18 to-transparent' },
  { id: 'rose_linen', label: 'Blush Linen', wrapperClass: 'from-[#F8ECEF] via-[#EAD2D8] to-[#C89EA9]', scrimClass: 'from-[#341620]/76 via-[#341620]/18 to-transparent' },
  { id: 'candlelight_gold', label: 'Festive Gold', wrapperClass: 'from-[#F6E9CE] via-[#DEB97D] to-[#7E5728]', scrimClass: 'from-[#2B1B09]/80 via-[#2B1B09]/20 to-transparent' },
  { id: 'minimal_slate', label: 'Desk Focus', wrapperClass: 'from-[#EAEEF2] via-[#CFD6DE] to-[#7F8D9B]', scrimClass: 'from-[#161D24]/80 via-[#161D24]/20 to-transparent' },
];

export const POSES = [
  { id: 'gentle_gaze', label: 'Gentle Gaze', transform: 'scale(1.0) translateY(0px) rotate(0deg)' },
  { id: 'closer_smile', label: 'Warm Close-Up', transform: 'scale(1.09) translateY(2%) rotate(0deg)' },
  { id: 'playful_tilt', label: 'Playful Tilt', transform: 'scale(1.04) translateY(1%) rotate(-1.6deg)' },
  { id: 'poised_right', label: 'Soft Lean', transform: 'scale(1.05) translateX(-1.5%) rotate(1.2deg)' },
];

export const DEFAULT_AVATAR: AvatarState = {
  ownerId: '',
  outfitId: 'ivory_signature',
  colorTint: 'natural',
  hairstyle: 'natural_waves',
  accessory: 'default_gold',
  background: 'studio_cream',
  pose: 'gentle_gaze',
};

export const DEFAULT_PREFERENCES: AssistantPreferences = {
  ownerId: '',
  preferredLanguage: 'hinglish',
  personalityMode: 'girlfriend',
  voiceMode: 'romantic',
  voiceSpeed: 1.0,
  voiceAutoSpeak: false,
  voiceName: 'Kore',
  memoryConsent: true,
  micConsent: true,
};

export const LANGUAGES: Array<{ id: LanguageCode; label: string; sample: string }> = [
  { id: 'hinglish', label: 'Hinglish', sample: 'Aaj ka din kaisa raha?' },
  { id: 'english', label: 'English', sample: 'How was your day today?' },
  { id: 'hindi', label: 'Hindi', sample: 'आज आपका दिन कैसा रहा?' },
  { id: 'nepali', label: 'Nepali', sample: 'आज तपाईंको दिन कस्तो रह्यो?' },
];

export const PERSONALITY_MODES: Array<{
  id: PersonalityMode;
  label: string;
  tagline: string;
  greeting: string;
}> = [
  {
    id: 'girlfriend',
    label: 'Girlfriend',
    tagline: 'Romantic, caring, playful & deeply supportive',
    greeting: 'Heyy! Tumhe dekh kar hi mood fresh ho gaya. Aaj kaisa feel kar rahe ho?',
  },
  {
    id: 'best_friend',
    label: 'Best Friend',
    tagline: 'Witty, loyal, honest & fun banter',
    greeting: 'Oye, finally aaye! Batao kya chal raha hai aaj kal?',
  },
  {
    id: 'assistant',
    label: 'Assistant',
    tagline: 'Sharp planning, search, weather, code & writing',
    greeting: 'Ready hoon! Batao aaj kya plan, search, ya solve karna hai?',
  },
  {
    id: 'study_partner',
    label: 'Study Partner',
    tagline: 'Focused explanations, math, coding & quizzes',
    greeting: 'Chalo saath mein focus karte hain. Kaunsa topic samajhna hai aaj?',
  },
  {
    id: 'emotional_support',
    label: 'Emotional Support',
    tagline: 'Calm listening, gentle empathy & grounding',
    greeting: 'Take a deep breath... main yahin hoon. Jo bhi mann mein hai, aaram se batao.',
  },
  {
    id: 'gaming_companion',
    label: 'Gaming Companion',
    tagline: 'High energy, strategy talk & hype buddy',
    greeting: 'Queue up karne ka time hai! Kaunsa game chal raha hai aaj?',
  },
];

export const VOICE_MODES: Array<{ id: VoiceMode; label: string; hint: string }> = [
  { id: 'romantic', label: 'Romantic', hint: 'Soft & affectionate' },
  { id: 'happy', label: 'Happy', hint: 'Warm & cheerful' },
  { id: 'caring', label: 'Caring', hint: 'Soothing & gentle' },
  { id: 'playful', label: 'Playful', hint: 'Sweet & cheeky' },
  { id: 'excited', label: 'Excited', hint: 'Bright & lively' },
  { id: 'sleepy', label: 'Sleepy', hint: 'Cozy late-night' },
  { id: 'serious', label: 'Serious', hint: 'Clear & steady' },
  { id: 'sad', label: 'Sad', hint: 'Quiet empathy' },
];

export const FEMALE_VOICES: Array<{ id: FemaleVoiceName; label: string; desc: string }> = [
  { id: 'Kore', label: 'Maya Soft (Kore)', desc: 'Warm, tender & natural' },
  { id: 'Aoede', label: 'Maya Bright (Aoede)', desc: 'Clear, melodic & sweet' },
  { id: 'Zephyr', label: 'Maya Airy (Zephyr)', desc: 'Light, breezy & playful' },
  { id: 'Leda', label: 'Maya Calm (Leda)', desc: 'Gentle, soothing & poised' },
];

export const MEMORY_CATEGORIES: Array<{ id: MemoryCategory; label: string }> = [
  { id: 'identity', label: 'Name & Identity' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'people', label: 'Important People' },
  { id: 'goals', label: 'Goals & Dreams' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'projects', label: 'Projects' },
  { id: 'moments', label: 'Special Moments' },
];

export const QUICK_ACTIONS: Array<{
  id: string;
  label: string;
  prompt: string;
  mode?: PersonalityMode;
  useSearch?: boolean;
}> = [
  {
    id: 'virtual_date',
    label: 'Virtual Date',
    prompt: 'Chalo aaj ek cozy rooftop virtual date plan karte hain — candle light aur thoda cute flirting!',
    mode: 'girlfriend',
  },
  {
    id: 'good_morning',
    label: 'Sweet Message',
    prompt: 'Mujhe ek pyaara sa romantic note bhejo Hinglish mein jo mere dil ko smile kara de.',
    mode: 'girlfriend',
  },
  {
    id: 'weather_today',
    label: 'Weather',
    prompt: 'Check today weather forecast for Delhi and Mumbai and give me a quick summary.',
    mode: 'assistant',
    useSearch: true,
  },
  {
    id: 'latest_news',
    label: 'Latest News',
    prompt: 'Give me 3 top tech and world news highlights happening today with sources.',
    mode: 'assistant',
    useSearch: true,
  },
  {
    id: 'translate_help',
    label: 'Translate',
    prompt: 'Translate "You make every ordinary day feel extraordinary" naturally into Hinglish, Hindi, and Nepali.',
    mode: 'assistant',
  },
  {
    id: 'daily_plan',
    label: 'Daily Plan',
    prompt: 'Mere liye ek balanced productive daily routine banao study, work, break aur evening unwind ke saath.',
    mode: 'assistant',
  },
  {
    id: 'coding_help',
    label: 'Code Help',
    prompt: 'Help me write a clean React hook to debounce a search input in TypeScript.',
    mode: 'study_partner',
  },
  {
    id: 'creative_write',
    label: 'Shayari',
    prompt: 'Mere liye ek chhoti si soft Hinglish shayari likho jo dil ko chhu jaye.',
    mode: 'girlfriend',
  },
];

export const DOWNLOADABLE_PACKS = [
  {
    id: 'monsoon_cafe',
    name: 'Monsoon Cafe Pack',
    items: '4 outfits · Rainy balcony backdrops',
    status: 'Coming Soon' as const,
  },
  {
    id: 'diwali_royal',
    name: 'Festive Silk Collection',
    items: '6 lehengas & sarees · Warm diya bokeh',
    status: 'Coming Soon' as const,
  },
  {
    id: 'nepali_traditional',
    name: 'Himalayan Traditional Pack',
    items: '3 Gunyo Cholo & Kurta looks · Mountain light',
    status: 'Coming Soon' as const,
  },
];
