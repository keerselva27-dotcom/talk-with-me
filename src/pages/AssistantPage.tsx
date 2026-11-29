import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Languages, Mic, Paperclip, Send, Trash2, X } from 'lucide-react';
import Button from '../components/Button';
import type { Recording } from '../types';
import { fileExtension } from '../utils/format';
import { translateToEnglish } from '../utils/translate';

type ChatRole = 'assistant' | 'user';
interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  translatedToEnglish?: string | null;
  attachments?: ChatAttachment[];
}

interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  url: string;
}

interface AssistantPayload {
  userText: string;
  englishText: string;
  attachments: Array<{ name: string; mimeType: string; size: number }>;
}

interface SpeechRecognitionAlternativeLike { transcript: string }
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
  length: number;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    [index: number]: SpeechRecognitionResultLike;
    length: number;
  };
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface Props {
  recording: Recording;
  speakingLang: string;
  onBack: () => void;
  onDeleteRecording: () => void;
}

const languageToLocale: Record<string, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN'
};

function buildGuidedReply(inputEnglish: string, attachmentCount: number): string {
  const t = inputEnglish.toLowerCase();
  const audioLine = attachmentCount > 0
    ? 'I have processed your audio attachment and I am with you.'
    : 'I hear you and I am with you.';
  if (t.includes('anxious') || t.includes('stress') || t.includes('overwhelm')) {
    return `${audioLine} Thank you for sharing this. Let us do one grounding step now: take 4 slow breaths, then choose one small task you can complete in 10 minutes.`;
  }
  if (t.includes('angry') || t.includes('frustrat')) {
    return `${audioLine} That sounds intense. Before reacting, try a short pause: unclench your jaw, relax your shoulders, and write one sentence about what boundary was crossed.`;
  }
  if (t.includes('sad') || t.includes('lonely') || t.includes('hurt')) {
    return `${audioLine} You do not have to carry this alone. For the next hour, try one gentle action: drink water, step outside for 5 minutes, and message one trusted person.`;
  }
  return `${audioLine} Thank you for opening up. If you want, tell me what happened, what emotion feels strongest, and what kind of support you need right now.`;
}

function buildAttachment(blob: Blob, name: string, mimeType: string): ChatAttachment {
  return {
    id: `att-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`,
    name,
    mimeType,
    size: blob.size,
    blob,
    url: URL.createObjectURL(blob)
  };
}

async function processAssistantPayload(payload: AssistantPayload): Promise<string> {
  await new Promise((resolve) => window.setTimeout(resolve, 1400));
  return buildGuidedReply(payload.englishText, payload.attachments.length);
}

export default function AssistantPage({ recording, speakingLang, onBack, onDeleteRecording }: Props) {
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const didAutoSendRef = useRef(false);

  const initialAttachmentName = `talk-with-me-${new Date().toISOString().slice(0, 10)}.${fileExtension(recording.mimeType)}`;
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [queuedAttachments, setQueuedAttachments] = useState<ChatAttachment[]>([
    buildAttachment(recording.blob, initialAttachmentName, recording.mimeType)
  ]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'a0', role: 'assistant', text: 'I am here to listen. I have queued your voice note as an attachment. You can send it directly or add text with it.' }
  ]);

  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isProcessing]);
  useEffect(() => () => speechRef.current?.stop(), []);
  useEffect(() => () => {
    queuedAttachments.forEach((a) => URL.revokeObjectURL(a.url));
    messages.forEach((m) => m.attachments?.forEach((a) => URL.revokeObjectURL(a.url)));
  }, []); // cleanup all attachment URLs on unmount

  const canUseSpeech = typeof window !== 'undefined' && !!(
    (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition
  );

  const submit = async (overrides?: { text?: string; useOnlyAttachment?: boolean }) => {
    const userText = overrides?.text ?? input.trim();
    if ((!userText && queuedAttachments.length === 0) || isSending) return;
    setIsSending(true);
    setIsProcessing(true);
    setAssistantError(null);
    setInput('');
    try {
      const translated = userText ? await translateToEnglish(userText) : null;
      const english = translated && translated.toLowerCase() !== userText.toLowerCase() ? translated : userText;
      const payload: AssistantPayload = {
        userText,
        englishText: english || 'User sent only audio attachment.',
        attachments: queuedAttachments.map((a) => ({ name: a.name, mimeType: a.mimeType, size: a.size }))
      };

      const userMessage: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: userText || 'Please process my attached voice note and guide me.',
        translatedToEnglish: translated && translated.toLowerCase() !== userText.toLowerCase() ? translated : null,
        attachments: queuedAttachments
      };
      setMessages((prev) => [...prev, userMessage]);
      setQueuedAttachments([]);

      const assistantText = await processAssistantPayload(payload);
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: assistantText
      };
      setMessages((prev) => [...prev, assistantMessage]);
      if (overrides?.useOnlyAttachment) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now() + 2}`,
            role: 'assistant',
            text: 'If you want, type a follow-up in any language mix and I will translate to English before I respond.'
          }
        ]);
      }
    } catch {
      setAssistantError('Could not translate right now. You can still continue in English or try again.');
      const userMessage: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: userText || 'Please process my attached voice note and guide me.',
        attachments: queuedAttachments
      };
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: buildGuidedReply(userText || 'audio note', queuedAttachments.length)
      };
      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setQueuedAttachments([]);
    } finally {
      setIsSending(false);
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (didAutoSendRef.current) return;
    didAutoSendRef.current = true;
    void submit({ text: '', useOnlyAttachment: true });
  }, []);

  const startVoiceInput = () => {
    if (isListening) {
      speechRef.current?.stop();
      setIsListening(false);
      return;
    }
    const Ctor =
      (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;
    if (!Ctor) {
      setAssistantError('Voice-to-text is not supported in this browser.');
      return;
    }

    setAssistantError(null);
    const r = new Ctor() as SpeechRecognitionLike;
    r.lang = languageToLocale[speakingLang] ?? 'en-IN';
    r.interimResults = true;
    r.maxAlternatives = 1;
    let finalText = '';
    r.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) finalText += `${t} `;
        else interim += t;
      }
      setInput(`${finalText}${interim}`.trim());
    };
    r.onerror = () => {
      setAssistantError('Voice-to-text could not start. Check microphone permissions and try again.');
      setIsListening(false);
    };
    r.onend = () => setIsListening(false);
    speechRef.current = r;
    r.start();
    setIsListening(true);
  };

  const attachAudioFromDevice = (files: FileList | null) => {
    if (!files?.length) return;
    setAssistantError(null);
    const toAdd: ChatAttachment[] = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('audio/')) {
        setAssistantError('Only audio files can be attached.');
        continue;
      }
      toAdd.push(buildAttachment(f, f.name, f.type || 'audio/webm'));
    }
    if (toAdd.length > 0) setQueuedAttachments((prev) => [...prev, ...toAdd]);
  };

  const removeQueuedAttachment = (id: string) => {
    setQueuedAttachments((prev) => {
      const found = prev.find((a) => a.id === id);
      if (found) URL.revokeObjectURL(found.url);
      return prev.filter((a) => a.id !== id);
    });
  };

  return (
    <main className="animate-rise flex min-h-screen w-full flex-col bg-cream-100">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 pb-4 pt-5 sm:px-6">
        <div className="flex items-center gap-2">
          <button onClick={onBack} aria-label="Go back" className="rounded-full p-2 text-ink-700 hover:bg-cream-200">
            <ArrowLeft size={20} />
          </button>
          <h1 className="font-display text-2xl sm:text-3xl">AI conversation</h1>
        </div>
        <Button variant="quiet" onClick={onDeleteRecording} icon={<Trash2 size={18} />}>Delete recording</Button>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 pb-4 sm:px-6">
        <section ref={chatScrollRef} className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-white p-4 ring-1 ring-cream-200">
          {messages.map((m) => (
            <article key={m.id} className={`max-w-3xl rounded-2xl px-4 py-3 ${m.role === 'assistant' ? 'bg-sky-100 text-ink-900' : 'ml-auto bg-lavender-100 text-ink-900'}`}>
              <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{m.role === 'assistant' ? 'Assistant' : 'You'}</p>
              <p className="mt-1 whitespace-pre-wrap">{m.text}</p>
              {!!m.attachments?.length && (
                <div className="mt-2 space-y-2">
                  {m.attachments.map((a) => (
                    <div key={a.id} className="rounded-xl bg-white/80 px-3 py-2">
                      <p className="text-xs text-ink-500">Attachment • {a.name}</p>
                      <audio controls src={a.url} className="mt-1 w-full" />
                    </div>
                  ))}
                </div>
              )}
              {m.translatedToEnglish && (
                <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 text-sm text-ink-700">
                  <span className="font-medium">Translated to English:</span> {m.translatedToEnglish}
                </p>
              )}
            </article>
          ))}
          {isProcessing && (
            <article className="max-w-3xl rounded-2xl bg-sky-100 px-4 py-3 text-ink-900">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Assistant</p>
              <p className="mt-1 animate-pulse">Processing your message and audio attachment…</p>
            </article>
          )}
        </section>

        <footer className="rounded-2xl bg-cream-50 p-3 ring-1 ring-cream-200">
          {assistantError && <p role="alert" className="mb-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">{assistantError}</p>}
          {!!queuedAttachments.length && (
            <div className="mb-2 flex flex-wrap gap-2">
              {queuedAttachments.map((a) => (
                <span key={a.id} className="inline-flex items-center gap-2 rounded-full bg-lavender-100 px-3 py-1 text-xs text-ink-700">
                  {a.name}
                  <button type="button" onClick={() => removeQueuedAttachment(a.id)} aria-label={`Remove ${a.name}`} className="rounded-full p-0.5 hover:bg-lavender-200">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={startVoiceInput}
              disabled={!canUseSpeech || isSending}
              className={`rounded-full p-3 transition-colors ${isListening ? 'bg-red-100 text-red-800' : 'bg-lavender-100 text-lavender-600'} disabled:cursor-not-allowed disabled:opacity-50`}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              title={canUseSpeech ? 'Voice input' : 'Voice input is not supported in this browser'}
            >
              <Mic size={20} />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending}
              className="rounded-full bg-lavender-100 p-3 text-lavender-600 transition-colors hover:bg-lavender-200 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Attach audio file"
              title="Attach audio"
            >
              <Paperclip size={20} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => {
                attachAudioFromDevice(e.target.files);
                e.currentTarget.value = '';
              }}
            />
            <label className="sr-only" htmlFor="assistant-input">Message</label>
            <textarea
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void submit();
                }
              }}
              rows={2}
              placeholder="Type or speak in any language mix. Attach audio if needed. Press Enter to send."
              className="min-h-12 flex-1 resize-none rounded-2xl border border-cream-200 bg-white px-4 py-3 text-base outline-none focus:border-sky-400"
            />
            <button
              type="button"
              onClick={() => void submit()}
              disabled={(!input.trim() && queuedAttachments.length === 0) || isSending}
              className="rounded-full bg-ink-900 p-3 text-cream-50 transition-colors hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="mt-2 inline-flex items-center gap-1 text-xs text-ink-500"><Languages size={14} /> Translation to English is best-effort and may be imperfect for mixed-language speech.</p>
        </footer>
      </div>
    </main>
  );
}
