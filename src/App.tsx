import { useCallback, useEffect, useState } from 'react';
import AssistantPage from './pages/AssistantPage';
import ConfirmDialog from './components/ConfirmDialog';
import MicIndicator from './components/MicIndicator';
import { useRecorder } from './hooks/useRecorder';
import CompletePage from './pages/CompletePage';
import IntroPage from './pages/IntroPage';
import LanguagePage from './pages/LanguagePage';
import SessionPage from './pages/SessionPage';
import SupportPage from './pages/SupportPage';
import WelcomePage from './pages/WelcomePage';
import type { Recording, Screen } from './types';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [introSeen, setIntroSeen] = useState(false); // memory only; nothing is written to browser storage
  const [speakingLang, setSpeakingLang] = useState('en');
  const [recording, setRecording] = useState<Recording | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveTo, setLeaveTo] = useState<Screen>('welcome');

  const rec = useRecorder((r) => {
    setRecording(r);
    setNotice('Your microphone was disconnected, so recording stopped. Here is what was captured.');
    setScreen('complete');
  });

  const micOn = rec.status === 'recording' || rec.status === 'paused';
  const hasUnsavedAudio = micOn || ((screen === 'complete' || screen === 'assistant') && !!recording);

  // Make the tab itself show that the microphone is on.
  useEffect(() => {
    document.title = micOn ? 'Microphone on - Talk With Me' : 'Talk With Me';
  }, [micOn]);

  // Warn before refresh or tab close would discard audio.
  useEffect(() => {
    if (!hasUnsavedAudio) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedAudio]);

  // The browser's Back button asks first instead of silently discarding audio.
  useEffect(() => {
    if (!hasUnsavedAudio) return;
    window.history.pushState({ talkWithMe: true }, '');
    const onPop = () => { window.history.pushState({ talkWithMe: true }, ''); setLeaveTo('welcome'); setLeaveOpen(true); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [hasUnsavedAudio]);

  const discardAndLeave = useCallback((to: Screen = 'welcome') => {
    rec.cancel();
    setRecording(null);
    setNotice(null);
    setLeaveOpen(false);
    setScreen(to);
    setLeaveTo('welcome');
  }, [rec]);

  const requestLeave = (to: Screen = 'welcome') => {
    setLeaveTo(to);
    if (hasUnsavedAudio) setLeaveOpen(true);
    else { rec.cancel(); setRecording(null); setNotice(null); setScreen(to); }
  };

  const startSession = async () => {
    if (rec.status === 'requesting' || micOn) return; // one session at a time
    setRecording(null);
    setNotice(null);
    setScreen('session');
    await rec.start();
  };

  const stopSession = async () => {
    const result = await rec.stop();
    if (!result || result.blob.size === 0) {
      rec.fail({ kind: 'empty', message: 'The recording came out empty, so there is nothing to play back.' });
      return;
    }
    setRecording(result);
    setScreen('complete');
  };

  const onStart = () => (introSeen ? startSession() : setScreen('intro'));

  let page;
  switch (screen) {
    case 'intro':
      page = <IntroPage onContinue={() => { setIntroSeen(true); void startSession(); }} onBack={() => setScreen('welcome')} />;
      break;
    case 'session':
      page = (
        <SessionPage status={rec.status} analyser={rec.analyser} elapsed={rec.elapsed} error={rec.error} speakingLang={speakingLang}
          onPause={rec.pause} onResume={rec.resume} onStop={stopSession} onLeave={() => requestLeave()} onRetry={startSession} />
      );
      break;
    case 'complete':
      page = recording ? (
        <CompletePage
          recording={recording}
          notice={notice}
          onDelete={() => discardAndLeave()}
          onRecordAgain={startSession}
          onSupport={() => requestLeave('support')}
          onTalkWithAssistant={() => setScreen('assistant')}
        />
      ) : null;
      break;
    case 'assistant':
      page = recording ? (
        <AssistantPage
          recording={recording}
          speakingLang={speakingLang}
          onBack={() => setScreen('complete')}
          onDeleteRecording={() => discardAndLeave()}
        />
      ) : null;
      break;
    case 'languages':
      page = <LanguagePage speakingLang={speakingLang} onChange={setSpeakingLang} onBack={() => setScreen('welcome')} />;
      break;
    case 'support':
      page = (
        <SupportPage
          onBack={() => setScreen('welcome')}
          onBooked={({ proName, slot }) => setBookingNotice(`Your demo session with ${proName} is set for ${slot}.`)}
        />
      );
      break;
    default:
      page = (
        <WelcomePage
          onStart={onStart}
          onLanguages={() => setScreen('languages')}
          onSupport={() => setScreen('support')}
          bookingNotice={bookingNotice}
        />
      );
  }

  return (
    <>
      <MicIndicator status={rec.status} />
      {page}
      {leaveOpen && (
        <ConfirmDialog
          title="Discard this recording?"
          message="It has not been saved anywhere and cannot be recovered once discarded."
          cancelLabel={micOn ? 'Keep recording' : 'Stay here'}
          confirmLabel="Discard and leave"
          onCancel={() => { setLeaveOpen(false); setLeaveTo('welcome'); }}
          onConfirm={() => discardAndLeave(leaveTo)}
        />
      )}
    </>
  );
}
