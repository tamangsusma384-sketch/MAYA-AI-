import { useCallback, useEffect, useRef, useState } from 'react';
import { FemaleVoiceName, LanguageCode, VoiceMode } from '../types/maya';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function useSpeechEngine() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [audioSourceLabel, setAudioSourceLabel] = useState<'studio' | 'device' | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsSynthesizing(false);
    setActiveMessageId(null);
    setAudioSourceLabel(null);
  }, []);

  const speakWithDeviceFallback = useCallback(
    (text: string, speed: number, language: LanguageCode, messageId?: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setVoiceError('Speech playback is not supported in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const cleaned = text.replace(/[*_#`>~]/g, '').slice(0, 800);
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang =
        language === 'hindi' ? 'hi-IN' : language === 'nepali' ? 'ne-NP' : 'en-IN';
      utterance.rate = Math.min(1.4, Math.max(0.7, speed));
      utterance.pitch = 1.08;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          (v.lang.startsWith('hi') || v.lang.includes('IN') || v.lang.startsWith('en')) &&
          /female|samantha|veena|lekha|heera|kalpana|zira|aria|google/i.test(v.name)
      );
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setAudioSourceLabel('device');
        setActiveMessageId(messageId ?? null);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveMessageId(null);
        setAudioSourceLabel(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveMessageId(null);
        setAudioSourceLabel(null);
      };
      window.speechSynthesis.speak(utterance);
    },
    []
  );

  const speak = useCallback(
    async (params: {
      text: string;
      voiceMode: VoiceMode;
      voiceName: FemaleVoiceName;
      language: LanguageCode;
      speed: number;
      messageId?: string;
    }) => {
      stopSpeaking();
      setVoiceError(null);
      setIsSynthesizing(true);
      setActiveMessageId(params.messageId ?? null);

      try {
        const res = await fetch('/api/maya/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: params.text,
            voiceMode: params.voiceMode,
            voiceName: params.voiceName,
            language: params.language,
          }),
        });

        if (!res.ok) {
          throw new Error('Studio voice unavailable right now.');
        }

        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!data.audioBase64) {
          throw new Error('No audio returned.');
        }

        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        audio.playbackRate = Math.min(1.4, Math.max(0.7, params.speed));
        audioRef.current = audio;

        audio.onplay = () => {
          setIsSynthesizing(false);
          setIsSpeaking(true);
          setAudioSourceLabel('studio');
        };
        audio.onended = () => {
          setIsSpeaking(false);
          setActiveMessageId(null);
          setAudioSourceLabel(null);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setIsSynthesizing(false);
          setIsSpeaking(false);
          setActiveMessageId(null);
          setAudioSourceLabel(null);
          speakWithDeviceFallback(params.text, params.speed, params.language, params.messageId);
        };

        await audio.play();
      } catch {
        setIsSynthesizing(false);
        speakWithDeviceFallback(params.text, params.speed, params.language, params.messageId);
      }
    },
    [stopSpeaking, speakWithDeviceFallback]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    async (options: {
      language: LanguageCode;
      onFinalTranscript?: (text: string) => void;
    }) => {
      stopSpeaking();
      setVoiceError(null);
      setTranscript('');

      const Ctor = getSpeechRecognitionCtor();
      if (Ctor) {
        try {
          const recognition = new Ctor();
          recognition.lang =
            options.language === 'hindi'
              ? 'hi-IN'
              : options.language === 'nepali'
                ? 'ne-NP'
                : 'en-IN';
          recognition.continuous = false;
          recognition.interimResults = true;

          let finalText = '';
          recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const chunk = res[0]?.transcript || '';
              if (res.isFinal) {
                finalText += chunk;
              } else {
                interim += chunk;
              }
            }
            setTranscript((finalText + interim).trim());
          };

          recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
              setVoiceError('Microphone access was denied. Enable it in browser or device settings.');
            } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
              setVoiceError('Could not catch that clearly. Please try again.');
            }
            setIsListening(false);
          };

          recognition.onend = () => {
            setIsListening(false);
            recognitionRef.current = null;
            const cleaned = finalText.trim();
            if (cleaned && options.onFinalTranscript) {
              options.onFinalTranscript(cleaned);
            }
          };

          recognitionRef.current = recognition;
          setIsListening(true);
          recognition.start();
          return;
        } catch {
          setIsListening(false);
        }
      }

      // Fallback: MediaRecorder + Gemini server transcription
      if (!navigator.mediaDevices?.getUserMedia) {
        setVoiceError('Microphone recording is not available in this browser.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.onstop = async () => {
          setIsListening(false);
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          if (blob.size < 400) return;

          const reader = new FileReader();
          reader.onloadend = async () => {
            const dataUrl = String(reader.result || '');
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
            if (!base64) return;
            try {
              const res = await fetch('/api/maya/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64: base64,
                  mimeType: blob.type || 'audio/webm',
                }),
              });
              const data = (await res.json()) as { transcript?: string; error?: string };
              if (data.transcript) {
                setTranscript(data.transcript);
                options.onFinalTranscript?.(data.transcript);
              } else if (data.error) {
                setVoiceError(data.error);
              }
            } catch {
              setVoiceError('Transcription failed. Check your connection.');
            }
          };
          reader.readAsDataURL(blob);
        };

        mediaRecorderRef.current = recorder;
        setIsListening(true);
        recorder.start();
      } catch {
        setVoiceError('Microphone permission is required for voice chat.');
        setIsListening(false);
      }
    },
    [stopSpeaking]
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  return {
    isSpeaking,
    isSynthesizing,
    isListening,
    transcript,
    setTranscript,
    voiceError,
    setVoiceError,
    activeMessageId,
    audioSourceLabel,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    speechSupported: Boolean(getSpeechRecognitionCtor() || (typeof navigator !== 'undefined' && navigator.mediaDevices)),
  };
}
