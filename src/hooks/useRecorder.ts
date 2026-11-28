import { useCallback, useEffect, useRef, useState } from 'react';
import type { Recording, RecorderStatus, RecorderError } from '../types';

const PREFERRED_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
const pickMimeType = () => PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported?.(t));

function describeError(e: unknown): RecorderError {
  switch (e instanceof DOMException ? e.name : '') {
    case 'NotAllowedError':
    case 'SecurityError':
      return { kind: 'denied', message: 'Your browser did not give Talk With Me permission to use the microphone.' };
    case 'NotFoundError':
    case 'OverconstrainedError':
      return { kind: 'no-device', message: 'No microphone was detected on this device.' };
    case 'NotReadableError':
    case 'AbortError':
      return { kind: 'busy', message: 'The microphone could not be opened, usually because another app or tab is using it.' };
    default:
      return { kind: 'failed', message: 'Something went wrong while starting the microphone.' };
  }
}

/**
 * Real microphone recording: getUserMedia -> MediaRecorder (audio) and
 * getUserMedia -> AudioContext -> AnalyserNode (live visualisation).
 * Audio chunks live only in memory. Nothing is uploaded or persisted.
 */
export function useRecorder(onInterrupted?: (r: Recording) => void) {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<RecorderError | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const chunks = useRef<Blob[]>([]);
  const elapsedRef = useRef(0);
  const token = useRef(0); // invalidates a start() that is still waiting for permission
  const starting = useRef(false);
  const interruptedCb = useRef(onInterrupted);
  interruptedCb.current = onInterrupted;

  /** Stop every microphone track and close the audio graph. */
  const release = useCallback(() => {
    stream.current?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    stream.current = null;
    const c = audioCtx.current;
    audioCtx.current = null;
    if (c && c.state !== 'closed') c.close().catch(() => undefined);
    setAnalyser(null);
  }, []);

  const finalize = (r: MediaRecorder): Recording => {
    const mimeType = r.mimeType || 'audio/webm';
    return { blob: new Blob(chunks.current, { type: mimeType }), mimeType, durationSec: Math.max(1, Math.round(elapsedRef.current)) };
  };

  // The timer only advances while actually recording.
  useEffect(() => {
    if (status !== 'recording') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      elapsedRef.current += (now - last) / 1000;
      last = now;
      setElapsed(elapsedRef.current);
    }, 250);
    return () => window.clearInterval(id);
  }, [status]);

  const start = useCallback(async () => {
    // Only one session at a time.
    if (recorder.current || starting.current) return;
    setError(null);

    if (!window.isSecureContext) {
      setError({ kind: 'insecure', message: 'Microphone access only works on secure pages.' });
      setStatus('error');
      return;
    }
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError({ kind: 'unsupported', message: 'This browser does not support audio recording.' });
      setStatus('error');
      return;
    }

    starting.current = true;
    const my = ++token.current;
    setStatus('requesting');

    // Created synchronously, inside the user's click, so browsers allow it to run.
    let ctx: AudioContext | null = null;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) { ctx = new AC(); void ctx.resume(); }
    } catch { ctx = null; }

    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (my !== token.current) { // user left while the permission prompt was open
        s.getTracks().forEach((t) => t.stop());
        ctx?.close().catch(() => undefined);
        return;
      }
      stream.current = s;
      audioCtx.current = ctx;
      if (ctx) {
        const node = ctx.createAnalyser();
        node.fftSize = 1024;
        node.smoothingTimeConstant = 0.8;
        ctx.createMediaStreamSource(s).connect(node); // not connected to speakers: no feedback
        setAnalyser(node);
      }

      chunks.current = [];
      elapsedRef.current = 0;
      setElapsed(0);
      const mimeType = pickMimeType();
      const r = mimeType ? new MediaRecorder(s, { mimeType }) : new MediaRecorder(s);
      r.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data); };
      r.onerror = () => {
        recorder.current = null;
        chunks.current = [];
        release();
        setError({ kind: 'failed', message: 'The recorder hit a problem, and nothing from this attempt was kept.' });
        setStatus('error');
      };
      // Microphone unplugged or revoked mid-session: keep what was captured.
      s.getAudioTracks().forEach((t) => {
        t.onended = () => {
          if (recorder.current !== r || r.state === 'inactive') return;
          r.onstop = () => {
            const rec = finalize(r);
            recorder.current = null;
            release();
            setStatus('idle');
            interruptedCb.current?.(rec);
          };
          r.stop();
        };
      });
      recorder.current = r;
      r.start(1000);
      setStatus('recording');
    } catch (e) {
      ctx?.close().catch(() => undefined);
      if (my !== token.current) return;
      recorder.current = null;
      release();
      setError(describeError(e));
      setStatus('error');
    } finally {
      if (my === token.current) starting.current = false;
    }
  }, [release]);

  const pause = useCallback(() => {
    if (recorder.current?.state === 'recording') { recorder.current.pause(); setStatus('paused'); }
  }, []);

  const resume = useCallback(() => {
    if (recorder.current?.state === 'paused') { recorder.current.resume(); setStatus('recording'); }
  }, []);

  const stop = useCallback(
    () =>
      new Promise<Recording | null>((resolve) => {
        const r = recorder.current;
        if (!r || r.state === 'inactive') return resolve(null);
        r.onstop = () => {
          const rec = finalize(r);
          recorder.current = null;
          release();
          setStatus('idle');
          resolve(rec);
        };
        r.stop();
      }),
    [release]
  );

  /** Stop and throw the audio away. */
  const cancel = useCallback(() => {
    token.current++;
    starting.current = false;
    const r = recorder.current;
    if (r) { r.onstop = null; r.ondataavailable = null; if (r.state !== 'inactive') r.stop(); }
    recorder.current = null;
    chunks.current = [];
    elapsedRef.current = 0;
    release();
    setElapsed(0);
    setError(null);
    setStatus('idle');
  }, [release]);

  // Leaving the page or unmounting always releases the microphone and discards audio.
  useEffect(() => () => cancel(), [cancel]);

  /** Surface an error from the caller (e.g. an empty recording). */
  const fail = useCallback((e: RecorderError) => { setError(e); setStatus('error'); }, []);

  return { status, elapsed, error, analyser, start, pause, resume, stop, cancel, fail };
}
