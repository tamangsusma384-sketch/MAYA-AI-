import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  Globe,
  ImagePlus,
  Mic,
  Plus,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  MAYA_PORTRAITS,
  OUTFIT_CATALOG,
  PERSONALITY_MODES,
} from '../data/catalog';
import {
  AssistantPreferences,
  AvatarState,
  ChatMessage,
  ConversationThread,
  SuggestedMemory,
} from '../types/maya';

interface ChatViewProps {
  conversations: ConversationThread[];
  activeConversationId: string | null;
  messages: ChatMessage[];
  isSending: boolean;
  chatError: string | null;
  avatar: AvatarState;
  preferences: AssistantPreferences;
  suggestedMemory: SuggestedMemory | null;
  isSpeaking: boolean;
  activeSpeechMessageId: string | null;
  isListening: boolean;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onSendMessage: (payload: {
    text: string;
    imageAttachment?: { data: string; mimeType: string; previewUrl: string; label: string };
    documentText?: string;
    documentLabel?: string;
    useSearch?: boolean;
  }) => void;
  onSpeakMessage: (msg: ChatMessage) => void;
  onStopSpeaking: () => void;
  onStartVoiceInput: (onFinal: (text: string) => void) => void;
  onAcceptMemory: (memory: SuggestedMemory) => void;
  onDismissMemory: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversations,
  activeConversationId,
  messages,
  isSending,
  chatError,
  avatar,
  preferences,
  suggestedMemory,
  isSpeaking,
  activeSpeechMessageId,
  isListening,
  onSelectConversation,
  onNewConversation,
  onSendMessage,
  onSpeakMessage,
  onStopSpeaking,
  onStartVoiceInput,
  onAcceptMemory,
  onDismissMemory,
}) => {
  const [input, setInput] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  const [imageAttachment, setImageAttachment] = useState<{
    data: string;
    mimeType: string;
    previewUrl: string;
    label: string;
  } | null>(null);
  const [docAttachment, setDocAttachment] = useState<{
    text: string;
    label: string;
  } | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  const outfit =
    OUTFIT_CATALOG.find((o) => o.id === avatar.outfitId) ?? OUTFIT_CATALOG[0];
  const modeInfo =
    PERSONALITY_MODES.find((m) => m.id === preferences.personalityMode) ??
    PERSONALITY_MODES[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      if (!base64) return;
      setImageAttachment({
        data: base64,
        mimeType: file.type || 'image/jpeg',
        previewUrl: dataUrl,
        label: file.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDocPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const text = String(reader.result || '').slice(0, 12000);
      if (text.trim()) {
        setDocAttachment({ text, label: file.name });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed && !imageAttachment && !docAttachment) return;
    if (isSending) return;

    onSendMessage({
      text: trimmed,
      imageAttachment: imageAttachment ?? undefined,
      documentText: docAttachment?.text,
      documentLabel: docAttachment?.label,
      useSearch,
    });
    setInput('');
    setImageAttachment(null);
    setDocAttachment(null);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-136px)] lg:h-[calc(100dvh-48px)] bg-white border border-[#E7DDD4] rounded-3xl overflow-hidden">
      {/* Chat header */}
      <div className="px-4 sm:px-5 py-3 border-b border-[#EFE7DF] flex items-center justify-between gap-3 bg-white shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={outfit.imageUrl || MAYA_PORTRAITS.defaultStudio}
            alt="Maya"
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-full object-cover object-top shrink-0 border border-[#E7DDD4]"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#231B18] truncate">Maya</p>
            <p className="text-xs text-[#6C5F58] truncate">
              {modeInfo.label} Mode · <span className="capitalize">{preferences.voiceMode}</span> tone
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="min-h-[38px] px-3 rounded-lg border border-[#E7DDD4] text-xs font-medium text-[#231B18] hover:bg-[#FAF6F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            History ({conversations.length})
          </button>
          <button
            onClick={onNewConversation}
            aria-label="New conversation"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-[#FAF6F2] border border-[#E7DDD4] text-[#231B18] hover:bg-[#F2EAE2] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Collapsible conversation history drawer */}
      {showHistory && (
        <div className="border-b border-[#EFE7DF] bg-[#FAF6F2] px-4 py-3 max-h-48 overflow-y-auto shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#231B18]">Saved Threads</span>
            <button
              onClick={() => setShowHistory(false)}
              className="text-xs text-[#6C5F58] hover:text-[#231B18] cursor-pointer"
            >
              Close
            </button>
          </div>
          {conversations.length === 0 ? (
            <p className="text-xs text-[#6C5F58]">No saved conversations yet.</p>
          ) : (
            <div className="space-y-1.5">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelectConversation(c.id);
                    setShowHistory(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    c.id === activeConversationId
                      ? 'bg-[#8B2D47] text-white'
                      : 'bg-white border border-[#E7DDD4] text-[#231B18] hover:bg-[#F2EAE2]'
                  }`}
                >
                  <p className="font-medium truncate">{c.title}</p>
                  <p
                    className={`truncate mt-0.5 ${
                      c.id === activeConversationId ? 'text-white/80' : 'text-[#6C5F58]'
                    }`}
                  >
                    {c.lastMessagePreview || 'Empty thread'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-[#FCF9F6]">
        {messages.length === 0 && (
          <div className="max-w-md mx-auto text-center py-10">
            <p className="font-display text-2xl font-semibold text-[#231B18]">
              Say hi to Maya
            </p>
            <p className="mt-2 text-sm text-[#6C5F58] leading-relaxed">
              Ask in Hinglish, English, Hindi, or Nepali — chat romantically, attach an image or
              document, search the web, or tap the speaker icon to hear Maya speak.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {[
                'Aaj kaisa din raha?',
                'Ek cute compliment do na',
                'Plan my study evening',
              ].map((starter) => (
                <button
                  key={starter}
                  onClick={() => onSendMessage({ text: starter })}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#E7DDD4] text-xs font-medium text-[#231B18] hover:border-[#8B2D47] transition-colors cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isPlayingThis = isSpeaking && activeSpeechMessageId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[74%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#8B2D47] text-white rounded-br-md'
                    : 'bg-white border border-[#E7DDD4] text-[#231B18] rounded-bl-md'
                }`}
              >
                {msg.imagePreviewUrl && (
                  <img
                    src={msg.imagePreviewUrl}
                    alt={msg.attachmentLabel || 'Shared image'}
                    className="mb-2.5 max-h-52 rounded-xl object-cover"
                  />
                )}
                {msg.hasAttachment && !msg.imagePreviewUrl && msg.attachmentLabel && (
                  <p
                    className={`mb-1.5 text-xs ${
                      isUser ? 'text-white/80' : 'text-[#6C5F58]'
                    }`}
                  >
                    Attachment · {msg.attachmentLabel}
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>

                {!isUser && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#EFE7DF] space-y-1">
                    <p className="text-[11px] font-medium text-[#6C5F58]">Web sources</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {msg.sources.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#8B2D47] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-[180px]">{src.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {!isUser && (
                <div className="mt-1.5 px-1 flex items-center gap-3 text-xs text-[#6C5F58]">
                  <button
                    onClick={() => (isPlayingThis ? onStopSpeaking() : onSpeakMessage(msg))}
                    className="inline-flex items-center gap-1 hover:text-[#8B2D47] transition-colors cursor-pointer"
                  >
                    {isPlayingThis ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{msg.emotion}</span>
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-md bg-white border border-[#E7DDD4] px-4 py-3 text-sm text-[#6C5F58]">
              Maya is typing...
            </div>
          </div>
        )}

        {suggestedMemory && (
          <div className="max-w-md rounded-2xl bg-[#F6EBEF] border border-[#E5CCD5] p-4">
            <p className="text-xs font-semibold text-[#8B2D47]">
              Save to Memory?
            </p>
            <p className="mt-1 text-sm font-medium text-[#231B18]">
              {suggestedMemory.title}
            </p>
            <p className="mt-0.5 text-xs text-[#6C5F58]">{suggestedMemory.content}</p>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => onAcceptMemory(suggestedMemory)}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-lg bg-[#8B2D47] text-white text-xs font-medium hover:bg-[#722138] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Remember</span>
              </button>
              <button
                onClick={onDismissMemory}
                className="min-h-[36px] px-3 rounded-lg bg-white border border-[#E7DDD4] text-xs font-medium text-[#6C5F58] hover:text-[#231B18] cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {chatError && (
          <div className="rounded-xl bg-[#FDF2F4] border border-[#EBCAD3] px-4 py-2.5 text-xs text-[#8B2D47]">
            {chatError}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Attachment previews */}
      {(imageAttachment || docAttachment) && (
        <div className="px-4 py-2 border-t border-[#EFE7DF] bg-[#FAF6F2] flex flex-wrap items-center gap-2 shrink-0">
          {imageAttachment && (
            <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-[#E7DDD4] px-2.5 py-1.5 text-xs text-[#231B18]">
              <img
                src={imageAttachment.previewUrl}
                alt="Preview"
                className="h-6 w-6 rounded object-cover"
              />
              <span className="truncate max-w-[140px]">{imageAttachment.label}</span>
              <button
                onClick={() => setImageAttachment(null)}
                aria-label="Remove image"
                className="text-[#6C5F58] hover:text-[#231B18] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {docAttachment && (
            <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-[#E7DDD4] px-2.5 py-1.5 text-xs text-[#231B18]">
              <FileText className="h-3.5 w-3.5 text-[#8B2D47]" />
              <span className="truncate max-w-[160px]">{docAttachment.label}</span>
              <button
                onClick={() => setDocAttachment(null)}
                aria-label="Remove document"
                className="text-[#6C5F58] hover:text-[#231B18] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="px-3 sm:px-4 py-3 border-t border-[#EFE7DF] bg-white shrink-0"
      >
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImagePick}
          className="hidden"
        />
        <input
          ref={docInputRef}
          type="file"
          accept=".txt,.md,.csv,.json,.js,.ts,.tsx,.py"
          onChange={handleDocPick}
          className="hidden"
        />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            aria-label="Attach image"
            className="min-h-[42px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6C5F58] hover:text-[#231B18] hover:bg-[#FAF6F2] transition-colors cursor-pointer"
          >
            <ImagePlus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => docInputRef.current?.click()}
            aria-label="Attach document"
            className="min-h-[42px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6C5F58] hover:text-[#231B18] hover:bg-[#FAF6F2] transition-colors cursor-pointer"
          >
            <FileText className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setUseSearch((v) => !v)}
            aria-label="Toggle web search"
            title="Web Search"
            className={`min-h-[42px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              useSearch
                ? 'bg-[#F6EBEF] text-[#8B2D47]'
                : 'text-[#6C5F58] hover:text-[#231B18] hover:bg-[#FAF6F2]'
            }`}
          >
            <Globe className="h-5 w-5" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              useSearch ? 'Search the web with Maya...' : 'Message Maya in Hinglish...'
            }
            className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#FAF6F2] border border-[#E7DDD4] text-sm text-[#231B18] placeholder:text-[#8E7F76] focus:border-[#8B2D47] focus:outline-none"
          />

          <button
            type="button"
            onClick={() =>
              onStartVoiceInput((spoken) => setInput((prev) => (prev ? `${prev} ${spoken}` : spoken)))
            }
            aria-label="Voice dictation"
            className={`min-h-[44px] min-w-[42px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              isListening
                ? 'bg-[#8B2D47] text-white'
                : 'bg-[#FAF6F2] border border-[#E7DDD4] text-[#231B18] hover:bg-[#F2EAE2]'
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>

          <button
            type="submit"
            disabled={isSending || (!input.trim() && !imageAttachment && !docAttachment)}
            aria-label="Send message"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#8B2D47] text-white hover:bg-[#722138] disabled:opacity-45 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
