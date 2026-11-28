import { useEffect, useRef } from 'react';

interface Props { analyser: AnalyserNode | null; active: boolean }

/** Live microphone level, drawn from an AnalyserNode's time-domain data. */
export default function Waveform({ analyser, active }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    const BARS = 40;
    const data = analyser ? new Uint8Array(analyser.fftSize) : null;
    let raf = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (analyser && data && active) analyser.getByteTimeDomainData(data);

      const step = w / BARS;
      const chunk = data ? Math.floor(data.length / BARS) : 0;
      g.lineWidth = step * 0.5;
      g.lineCap = 'round';
      g.strokeStyle = active ? '#A996D3' : '#DDD3F0';
      for (let i = 0; i < BARS; i++) {
        let peak = 0;
        if (data && active) {
          for (let j = i * chunk; j < (i + 1) * chunk; j++) peak = Math.max(peak, Math.abs(data[j] - 128) / 128);
        }
        const bar = Math.max(4, Math.min(1, peak * 2.5) * h);
        const x = step * i + step / 2;
        g.beginPath();
        g.moveTo(x, (h - bar) / 2);
        g.lineTo(x, (h + bar) / 2);
        g.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [analyser, active]);

  return <canvas ref={ref} role="img" aria-label="Live microphone level" data-testid="waveform" className="h-16 w-full max-w-xs" />;
}
