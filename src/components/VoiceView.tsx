import React, { useState } from 'react';
import { Mic, MicOff, Square, Volume2 } from 'lucide-react';
import { FEMALE_VOICES, VOICE_MODES } from '../data/catalog';
import {
  AssistantPreferences,
  AvatarState,
  FemaleVoiceName,
  VoiceMode,
} from '../types/maya';
import { MayaAvatarStage } from './MayaAvatarStage';

interface VoiceViewProps {
  avatar: AvatarState;
  preferences: AssistantPreferences;
  isListening: boolean;
  isSpeaking: boolean;
  isSynthesizing: boolean;
  isThinking: boolean;
  transcript: string;
  lastReply: string;
  voiceError: string | null;
  audioSourceLabel: 'studio' | 'device' | null;
  onToggleListen: (continuous: boolean) => void;
  onInterrupt: () => void;
  onUpdatePreferences: (patch: Partial<AssistantPreferences>) => void;
  onTestVoice: () => void;
}

const WAVE_BARS = [18, 30, 46, 62, 42, 74, 58, 34, 66, 48, 28, 54, 40, 24, 36, 20];

export const VoiceView: React.FC<VoiceViewProps> = ({
  avatar,
  preferences,
  isListening,
  isSpeaking,
  isSynthesizing,
  isThinking,
  transcript,
  lastReply,
  voiceError,
  audioSourceLabel,
  onToggleListen,
  onInterrupt,
  onUpdatePreferences,
  onTestVoice,
}) => {
  const [continuousMode, setContinuousMode] = useState(true);

  const statusText = isListening
    ? 'Listening to you...'
    : isThinking
      ? 'Maya is thinking...'
      : isSynthesizing
        ? 'Preparing Maya’s voice...'
        : isSpeaking
          ? audioSourceLabel === 'studio'
            ? 'Maya is speaking (Studio Voice)'
            : 'Maya is speaking (Device Voice)'
          : 'Tap the microphone to talk';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start pb-8">
      {/* Left: Large animated avatar + waveform + mic controls */}
      <div className="lg:col-span-6 flex flex-col items-center bg-white border border-[#E7DDD4] rounded-3xl p-6 sm:p-8">
        <div className="w-full max-w-[300px]">
          <MayaAvatarStage
            avatar={avatar}
            isSpeaking={isSpeaking}
            isListening={isListening}
            aspect="compact"
          />
        </div>

        <p className="mt-5 text-sm font-medium text-[#231B18]">{statusText}</p>

        {/* Clean SVG Audio Waveform */}
        <div className="mt-4 h-14 w-full max-w-xs flex items-center justify-center gap-1.5" aria-hidden="true">
          {WAVE_BARS.map((height, idx) => {
            const active = isSpeaking || isListening;
            const barScale = active ? 0.45 + ((idx * 17) % 55) / 100 : 0.16;
            return (
              <span
                key={idx}
                style={{
                  height: `${Math.round(height * barScale)}px`,
                  transitionDelay: `${idx * 18}ms`,
                }}
                className={`w-1.5 rounded-full transition-all duration-300 ${
                  isSpeaking
                    ? 'bg-[#8B2D47]'
                    : isListening
                      ? 'bg-[#B8843F]'
                      : 'bg-[#DCCFC4]'
                }`}
              />
            );
          })}
        </div>

        {/* Live transcript & reply preview */}
        <div className="mt-3 w-full text-center min-h-[54px] space-y-1.5">
          {transcript && (
            <p className="text-xs text-[#6C5F58]">
              You: <span className="text-[#231B18]">&ldquo;{transcript}&rdquo;</span>
            </p>
          )}
          {lastReply && (
            <p className="text-sm text-[#231B18] leading-relaxed line-clamp-3">
              &ldquo;{lastReply}&rdquo;
            </p>
          )}
        </div>

        {voiceError && (
          <p className="mt-3 text-xs text-[#8B2D47] text-center">{voiceError}</p>
        )}

        {/* Primary microphone & interrupt controls */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={() => onToggleListen(continuousMode)}
            disabled={isThinking}
            aria-label={isListening ? 'Stop listening' : 'Start talking to Maya'}
            className={`h-16 w-16 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
              isListening
                ? 'bg-[#231B18] text-white'
                : 'bg-[#8B2D47] text-white hover:bg-[#722138]'
            }`}
          >
            {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>

          {(isSpeaking || isSynthesizing) && (
            <button
              onClick={onInterrupt}
              aria-label="Interrupt Maya"
              className="h-12 px-4 rounded-xl border border-[#DFD3C8] bg-[#FAF6F2] text-sm font-medium text-[#231B18] hover:bg-[#F2EAE2] inline-flex items-center gap-2 cursor-pointer"
            >
              <Square className="h-3.5 w-3.5 fill-current text-[#8B2D47]" />
              <span>Interrupt</span>
            </button>
          )}

          <button
            onClick={onTestVoice}
            disabled={isSpeaking || isSynthesizing}
            className="h-12 px-4 rounded-xl border border-[#DFD3C8] bg-white text-sm font-medium text-[#231B18] hover:bg-[#FAF6F2] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-[#8B2D47]" />
            <span>Sample</span>
          </button>
        </div>

        <label className="mt-5 inline-flex items-center gap-2.5 text-xs text-[#6C5F58] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={continuousMode}
            onChange={(e) => setContinuousMode(e.target.checked)}
            className="h-4 w-4 accent-[#8B2D47]"
          />
          <span>Continuous conversation (auto-listen after Maya replies)</span>
        </label>
      </div>

      {/* Right: Emotional voice modes & studio controls */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white border border-[#E7DDD4] rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#231B18]">
            Emotional Voice Mode
          </h2>
          <p className="mt-1 text-xs text-[#6C5F58]">
            Shapes Maya’s speaking tone, pauses, warmth, and emotional expression.
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {VOICE_MODES.map((vm) => {
              const active = preferences.voiceMode === vm.id;
              return (
                <button
                  key={vm.id}
                  onClick={() => onUpdatePreferences({ voiceMode: vm.id as VoiceMode })}
                  className={`min-h-[58px] p-3 rounded-xl text-left border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#8B2D47] border-[#8B2D47] text-white'
                      : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18] hover:border-[#8B2D47]/50'
                  }`}
                >
                  <p className="text-xs font-semibold">{vm.label}</p>
                  <p
                    className={`mt-0.5 text-[11px] truncate ${
                      active ? 'text-white/80' : 'text-[#6C5F58]'
                    }`}
                  >
                    {vm.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E7DDD4] rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#231B18]">
              Female Voice Profile
            </h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FEMALE_VOICES.map((voice) => {
                const active = preferences.voiceName === voice.id;
                return (
                  <button
                    key={voice.id}
                    onClick={() =>
                      onUpdatePreferences({ voiceName: voice.id as FemaleVoiceName })
                    }
                    className={`p-3.5 rounded-xl text-left border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F6EBEF] border-[#8B2D47] text-[#231B18]'
                        : 'bg-[#FAF6F2] border-[#E7DDD4] text-[#231B18] hover:border-[#8B2D47]/40'
                    }`}
                  >
                    <p className="text-xs font-semibold">{voice.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#6C5F58]">{voice.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE7DF]">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="voice-speed-slider" className="text-xs font-semibold text-[#231B18]">
                Speaking Speed
              </label>
              <span className="text-xs font-medium text-[#8B2D47] tabular-nums">
                {preferences.voiceSpeed.toFixed(2)}x
              </span>
            </div>
            <input
              id="voice-speed-slider"
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={preferences.voiceSpeed}
              onChange={(e) =>
                onUpdatePreferences({ voiceSpeed: parseFloat(e.target.value) })
              }
              className="w-full accent-[#8B2D47] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#6C5F58] mt-1">
              <span>Soft &amp; slow</span>
              <span>Natural</span>
              <span>Brisk</span>
            </div>
          </div>

          <label className="pt-4 border-t border-[#EFE7DF] flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-[#231B18]">Auto-speak chat replies</p>
              <p className="text-xs text-[#6C5F58]">
                Automatically read Maya’s replies aloud in Chat.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.voiceAutoSpeak}
              onChange={(e) => onUpdatePreferences({ voiceAutoSpeak: e.target.checked })}
              className="h-5 w-5 accent-[#8B2D47] shrink-0"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
