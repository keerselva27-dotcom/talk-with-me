import { useCallback, useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import { Download, Trash2, Mic, HeartHandshake, MessageCircle } from 'lucide-react';
import Button from '../components/Button';
import PageShell from '../components/PageShell';
import SafetyNote from '../components/SafetyNote';
import { fileExtension, formatTime } from '../utils/format';
import type { Recording } from '../types';

interface Props {
  recording: Recording;
  notice?: string | null;
  onDelete: () => void;
  onRecordAgain: () => void;
  onSupport: () => void;
  onTalkWithAssistant: () => void;
}

export default function CompletePage({ recording, notice, onDelete, onRecordAgain, onSupport, onTalkWithAssistant }: Props) {
  const url = useMemo(() => URL.createObjectURL(recording.blob), [recording]);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const fileName = `talk-with-me-${new Date().toISOString().slice(0, 10)}.${fileExtension(recording.mimeType)}`;

  // Chrome's MediaRecorder files report an infinite duration until the end is reached; this fixes the seek bar.
  const fixDuration = (e: SyntheticEvent<HTMLAudioElement>) => {
    const a = e.currentTarget;
    if (a.duration === Infinity) {
      a.currentTime = 1e101;
      a.ontimeupdate = () => { a.ontimeupdate = null; a.currentTime = 0; };
    }
  };

  const handleDownload = useCallback(() => {
    setDownloadError(null);
    if (recording.blob.size === 0) {
      setDownloadError('This recording is empty, so there is nothing to download.');
      return;
    }
    try {
      const downloadUrl = URL.createObjectURL(recording.blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    } catch {
      setDownloadError('Your browser blocked the download. Try opening this app in a current Chrome, Edge, Firefox, or Safari.');
    }
  }, [fileName, recording.blob]);

  return (
    <PageShell>
      <div className="flex flex-1 flex-col justify-center">
        <h1 className="font-display text-3xl">Thank you for sharing.</h1>
        <p className="mt-3 text-ink-700">You spoke for {formatTime(recording.durationSec)}.</p>
        {notice && <p role="status" className="mt-4 rounded-2xl bg-sky-100 px-4 py-3 text-sm">{notice}</p>}

        <div className="mt-8 rounded-3xl bg-cream-50 p-5 shadow-sm ring-1 ring-cream-200">
          {playbackFailed ? (
            <div role="alert" data-testid="playback-error">
              <p className="font-medium">This recording can't be played here.</p>
              <p className="mt-1 text-sm text-ink-700">
                The audio may be damaged, or your browser can't play this format. You can still try downloading it to your device, delete it, or record again.
              </p>
            </div>
          ) : (
            <audio controls src={url} onLoadedMetadata={fixDuration} onError={() => setPlaybackFailed(true)} className="w-full" aria-label="Playback of your recording" />
          )}
          <p className="mt-3 text-sm text-ink-500">
            Not saved. This recording is held in this tab's memory only, has not been uploaded anywhere, and disappears if you delete it or close, leave or refresh the page.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Button variant="danger" onClick={onDelete} icon={<Trash2 size={20} />}>Delete recording now</Button>
          <Button type="button" variant="secondary" onClick={handleDownload} icon={<Download size={20} />}>Download a copy to this device</Button>
          {downloadError && <p role="alert" className="-mt-1 text-center text-sm text-red-800">{downloadError}</p>}
          <p className="-mt-1 text-center text-xs text-ink-500">Your choice. The file goes only to your own device. We keep no copy.</p>
          <div className="rounded-2xl bg-sky-100 px-4 py-3 text-center text-sm text-ink-700">
            <p className="font-medium">Do you wish to have a conversation about this with our AI assistant?</p>
            <Button className="mt-3" variant="secondary" onClick={onTalkWithAssistant} icon={<MessageCircle size={20} />}>
              Yes, continue with AI assistant
            </Button>
            <p className="mt-2 text-xs text-ink-500">If you continue, this recording is attached to the next screen.</p>
          </div>
          <Button variant="quiet" onClick={onRecordAgain} icon={<Mic size={20} />}>Delete and record again</Button>
          <Button variant="quiet" onClick={onSupport} icon={<HeartHandshake size={20} />}>Explore professional support</Button>
        </div>
        <SafetyNote className="mt-6" />
      </div>
    </PageShell>
  );
}
