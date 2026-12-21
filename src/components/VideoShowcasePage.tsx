import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  ArrowLeft,
  Subtitles,
  Music,
  Loader2,
  Film,
  Share2,
  AlertCircle,
  Smartphone,
  Monitor,
  Mic,
  HardDrive,
  Check,
} from 'lucide-react';
import { CONTACT } from '../data/properties';
import { getAccessToken, googleSignIn } from '../lib/googleAuth';
import { uploadFileToDrive } from '../lib/googleDrive';
import { BrandLogo } from './BrandLogo';

interface VideoShowcasePageProps {
  onBackHome: () => void;
  onOpenSocialHub: () => void;
  onOpenDrive: () => void;
}

type AspectFormat = '9:16' | '16:9';
type VoiceOption = 'Charon' | 'Kore';

interface VideoScene {
  id: string;
  shortLabel: string;
  title: string;
  weight: number;
  narration: string;
  images: string[];
}

const SCENES: VideoScene[] = [
  {
    id: 'intro',
    shortLabel: '01 Intro',
    title: 'Brand Reveal',
    weight: 0.95,
    narration:
      'Welcome to Crisp International Properties — your trusted partner in luxury living across Nairobi, Kenya.',
    images: ['/src/assets/images/hero_nairobi_villa_1797887134320.jpg'],
  },
  {
    id: 'westlands',
    shortLabel: '02 Westlands',
    title: 'Skyline Penthouse',
    weight: 1.05,
    narration:
      'From panoramic skyline penthouses in Westlands, designed for elevated city living...',
    images: ['/src/assets/images/prop_westlands_penthouse_1797887136244.jpg'],
  },
  {
    id: 'karen-muthaiga',
    shortLabel: '03 Karen & Muthaiga',
    title: 'Signature Estates',
    weight: 1.25,
    narration:
      '...to secluded stone-and-glass estates in Karen, and diplomatic heirloom residences in Muthaiga...',
    images: [
      '/src/assets/images/prop_karen_estate_1797887136410.jpg',
      '/src/assets/images/prop_muthaiga_residence_1797887138071.jpg',
    ],
  },
  {
    id: 'runda-kilimani',
    shortLabel: '04 Runda & Kilimani',
    title: 'Verified Portfolio',
    weight: 1.3,
    narration:
      '...palatial mansions in Runda, serene residences in Kilimani, Lavington, Nyari, Kileleshwa, and Ruaka — every title carefully verified.',
    images: [
      '/src/assets/images/prop_runda_mansion_1797887136252.jpg',
      '/src/assets/images/prop_kilimani_apartment_1797887138779.jpg',
    ],
  },
  {
    id: 'stats',
    shortLabel: '05 Track Record',
    title: 'Proven Trust',
    weight: 1.15,
    narration:
      'With over ten years of experience, five hundred properties sold, and more than one thousand happy clients across fifty neighborhoods...',
    images: ['/src/assets/images/hero_nairobi_villa_1797887134320.jpg'],
  },
  {
    id: 'services',
    shortLabel: '06 Services',
    title: 'Full Advisory',
    weight: 1.2,
    narration:
      '...we deliver property sales, executive rentals, management, prime land, commercial properties, and tailored investment advisory.',
    images: ['/src/assets/images/prop_muthaiga_residence_1797887138071.jpg'],
  },
  {
    id: 'outro',
    shortLabel: '07 Contact',
    title: 'Get In Touch',
    weight: 1.4,
    narration:
      'Begin your journey today. Reach us on plus 254, 700, 047, 047, or call and WhatsApp Mohamed Alkindy directly on plus 254, 723, 593, 868. Crisp International Properties — your partner in luxury living.',
    images: ['/src/assets/images/hero_nairobi_villa_1797887134320.jpg'],
  },
];

const FULL_SCRIPT = SCENES.map((s) => s.narration).join(' ');
const TOTAL_WEIGHT = SCENES.reduce((acc, s) => acc + s.weight, 0);
const DEFAULT_DURATION_SEC = 48;

const ALL_ASSET_URLS = Array.from(
  new Set([
    '/assets/crisp-logo-light.png',
    ...SCENES.flatMap((s) => s.images),
  ])
);

function getSceneTimings(totalDuration: number) {
  let cursor = 0;
  return SCENES.map((scene) => {
    const dur = (scene.weight / TOTAL_WEIGHT) * totalDuration;
    const start = cursor;
    const end = cursor + dur;
    cursor = end;
    return { scene, start, end, dur };
  });
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

function easeInOut(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  zoom = 1,
  panX = 0,
  panY = 0
) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > canvasRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const x = (w - drawW) / 2 + panX * w * 0.04;
  const y = (h - drawH) / 2 + panY * h * 0.03;
  ctx.drawImage(img, x, y, drawW, drawH);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function VideoShowcasePage({
  onBackHome,
  onOpenSocialHub,
  onOpenDrive,
}: VideoShowcasePageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioBase64Ref = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const voiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const musicNodesRef = useRef<{ stop: () => void } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);
  const playbackStartCtxTimeRef = useRef<number>(0);
  const playbackStartOffsetRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const isExportingRef = useRef<boolean>(false);
  const currentTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(DEFAULT_DURATION_SEC);

  const [assetsReady, setAssetsReady] = useState(false);
  const [format, setFormat] = useState<AspectFormat>('9:16');
  const [voice, setVoice] = useState<VoiceOption>('Charon');
  const [showCaptions, setShowCaptions] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [muted, setMuted] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DEFAULT_DURATION_SEC);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [loadedVoice, setLoadedVoice] = useState<VoiceOption | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [savingToDrive, setSavingToDrive] = useState(false);
  const [driveSavedMsg, setDriveSavedMsg] = useState<string | null>(null);

  const canvasWidth = format === '9:16' ? 720 : 1280;
  const canvasHeight = format === '9:16' ? 1280 : 720;

  // Keep refs synced for rAF loop
  const formatRef = useRef(format);
  formatRef.current = format;
  const captionsRef = useRef(showCaptions);
  captionsRef.current = showCaptions;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const musicEnabledRef = useRef(musicEnabled);
  musicEnabledRef.current = musicEnabled;

  // Preload all images and transparent Crisp logo once
  useEffect(() => {
    let cancelled = false;
    let loaded = 0;

    ALL_ASSET_URLS.forEach((url) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const done = () => {
        loaded += 1;
        if (!cancelled && loaded === ALL_ASSET_URLS.length) {
          setAssetsReady(true);
        }
      };
      img.onload = () => {
        imagesRef.current[url] = img;
        done();
      };
      img.onerror = done;
      img.src = url;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtor();
      const master = ctx.createGain();
      master.gain.value = mutedRef.current ? 0 : 1;
      master.connect(ctx.destination);

      const musicGain = ctx.createGain();
      musicGain.gain.value = musicEnabledRef.current ? 0.08 : 0;
      musicGain.connect(master);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      musicGainRef.current = musicGain;
    }
    return audioCtxRef.current;
  }, []);

  // Gentle synthesized luxury ambient pad chord bed (Cmin9 / Fmaj7 shimmer)
  const startAmbientPad = useCallback(
    (destinationNode?: AudioNode) => {
      const ctx = ensureAudioContext();
      if (musicNodesRef.current) {
        musicNodesRef.current.stop();
        musicNodesRef.current = null;
      }

      const target = musicGainRef.current!;
      if (destinationNode) {
        target.disconnect();
        target.connect(masterGainRef.current!);
        target.connect(destinationNode);
      }

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 1.2;
      filter.connect(target);

      const freqs = [130.81, 196.0, 233.08, 293.66]; // Cm9 luxury moody warm chord
      const oscs: OscillatorNode[] = [];
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1.5) * 4;
        g.gain.value = idx === 0 ? 0.35 : 0.2;
        osc.connect(g);
        g.connect(filter);
        osc.start();
        oscs.push(osc);
      });

      musicNodesRef.current = {
        stop: () => {
          try {
            lfo.stop();
            oscs.forEach((o) => o.stop());
            filter.disconnect();
          } catch {
            // already stopped
          }
        },
      };
    },
    [ensureAudioContext]
  );

  const stopAudioNodes = useCallback(() => {
    if (voiceSourceRef.current) {
      try {
        voiceSourceRef.current.stop();
        voiceSourceRef.current.disconnect();
      } catch {
        // already stopped
      }
      voiceSourceRef.current = null;
    }
    if (musicNodesRef.current) {
      musicNodesRef.current.stop();
      musicNodesRef.current = null;
    }
  }, []);

  // Update mute / music gain live
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        muted ? 0 : 1,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
  }, [muted]);

  useEffect(() => {
    if (musicGainRef.current && audioCtxRef.current) {
      musicGainRef.current.gain.setTargetAtTime(
        musicEnabled ? 0.08 : 0,
        audioCtxRef.current.currentTime,
        0.08
      );
    }
  }, [musicEnabled]);

  // Fetch studio WAV voiceover from Express /api/voiceover powered by gemini-3.8-flash-lite-tts
  const loadVoiceover = useCallback(
    async (selectedVoice: VoiceOption): Promise<AudioBuffer | null> => {
      if (loadedVoice === selectedVoice && audioBufferRef.current) {
        return audioBufferRef.current;
      }

      setVoiceLoading(true);
      setVoiceError(null);

      try {
        const res = await fetch('/api/voiceover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            script: FULL_SCRIPT,
            voice: selectedVoice,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Could not generate studio voiceover.');
        }

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const ctx = ensureAudioContext();
        const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));

        audioBase64Ref.current = data.audioBase64;
        audioBufferRef.current = decoded;
        durationRef.current = decoded.duration;
        setDuration(decoded.duration);
        setLoadedVoice(selectedVoice);
        setVoiceReady(true);
        setVoiceLoading(false);
        return decoded;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load studio voiceover audio.';
        setVoiceError(message);
        setVoiceLoading(false);
        return null;
      }
    },
    [ensureAudioContext, loadedVoice]
  );

  // Core 60fps canvas frame renderer
  const renderFrame = useCallback((t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const isPortrait = formatRef.current === '9:16';
    const total = durationRef.current || DEFAULT_DURATION_SEC;
    const clampedT = Math.max(0, Math.min(total, t));
    const timings = getSceneTimings(total);

    let activeIdx = timings.findIndex(
      (item) => clampedT >= item.start && clampedT < item.end
    );
    if (activeIdx === -1) activeIdx = timings.length - 1;
    const active = timings[activeIdx];
    const localProgress =
      active.dur > 0 ? Math.min(1, Math.max(0, (clampedT - active.start) / active.dur)) : 0;
    const enterAlpha = easeOutCubic(Math.min(1, localProgress / 0.16));
    const fadeOutAlpha =
      activeIdx < timings.length - 1
        ? easeOutCubic(Math.min(1, (1 - localProgress) / 0.12))
        : 1;
    const contentAlpha = Math.min(enterAlpha, fadeOutAlpha);

    // Base Obsidian
    ctx.fillStyle = '#070706';
    ctx.fillRect(0, 0, w, h);

    // Background image(s) with smooth Ken Burns zoom & internal cross-dissolve
    const imgs = active.scene.images;
    if (imgs.length === 1) {
      const im = imagesRef.current[imgs[0]];
      if (im) {
        ctx.save();
        ctx.globalAlpha = active.scene.id === 'intro' ? 0.28 : 1;
        drawCoverImage(
          ctx,
          im,
          w,
          h,
          1.03 + localProgress * 0.09,
          (localProgress - 0.5) * 0.5,
          0
        );
        ctx.restore();
      }
    } else if (imgs.length >= 2) {
      const im1 = imagesRef.current[imgs[0]];
      const im2 = imagesRef.current[imgs[1]];
      const blend = easeInOut(Math.max(0, Math.min(1, (localProgress - 0.42) / 0.18)));
      if (im1) {
        ctx.save();
        ctx.globalAlpha = 1 - blend;
        drawCoverImage(ctx, im1, w, h, 1.03 + localProgress * 0.08, -0.35 + localProgress * 0.4, 0);
        ctx.restore();
      }
      if (im2) {
        ctx.save();
        ctx.globalAlpha = blend;
        drawCoverImage(ctx, im2, w, h, 1.1 - localProgress * 0.06, 0.35 - localProgress * 0.4, 0);
        ctx.restore();
      }
    }

    // Cinematic dark vignette & contrast scrim
    const scrim = ctx.createLinearGradient(0, 0, 0, h);
    if (active.scene.id === 'intro' || active.scene.id === 'outro' || active.scene.id === 'stats' || active.scene.id === 'services') {
      scrim.addColorStop(0, 'rgba(6,6,6,0.78)');
      scrim.addColorStop(0.5, 'rgba(6,6,6,0.68)');
      scrim.addColorStop(1, 'rgba(6,6,6,0.92)');
    } else {
      scrim.addColorStop(0, 'rgba(6,6,6,0.58)');
      scrim.addColorStop(0.45, 'rgba(6,6,6,0.16)');
      scrim.addColorStop(0.75, 'rgba(6,6,6,0.62)');
      scrim.addColorStop(1, 'rgba(6,6,6,0.92)');
    }
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm gold radial atmosphere
    const radial = ctx.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.36, Math.max(w, h) * 0.55);
    radial.addColorStop(0, 'rgba(201,162,39,0.11)');
    radial.addColorStop(1, 'rgba(201,162,39,0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // Ambient floating subtle gold dust motes
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const seed = i * 97.3;
      const px = ((seed * 13.7 + clampedT * (6 + (i % 4) * 2)) % w);
      const py = ((seed * 7.1 - clampedT * (8 + (i % 3) * 3)) % h + h) % h;
      const alpha = 0.08 + 0.08 * Math.sin(clampedT * 1.4 + i);
      ctx.fillStyle = `rgba(223, 184, 58, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const logoImg = imagesRef.current['/assets/crisp-logo-light.png'];
    const padX = isPortrait ? 54 : 84;

    // Subtle editorial corner frame
    ctx.save();
    ctx.strokeStyle = 'rgba(201,162,39,0.38)';
    ctx.lineWidth = 2;
    const corner = isPortrait ? 26 : 30;
    const m = isPortrait ? 28 : 34;
    ctx.beginPath();
    ctx.moveTo(m, m + corner); ctx.lineTo(m, m); ctx.lineTo(m + corner, m);
    ctx.moveTo(w - m - corner, m); ctx.lineTo(w - m, m); ctx.lineTo(w - m, m + corner);
    ctx.moveTo(m, h - m - corner); ctx.lineTo(m, h - m); ctx.lineTo(m + corner, h - m);
    ctx.moveTo(w - m - corner, h - m); ctx.lineTo(w - m, h - m); ctx.lineTo(w - m, h - m - corner);
    ctx.stroke();
    ctx.restore();

    // Small persistent top watermark during middle scenes
    if (active.scene.id !== 'intro' && active.scene.id !== 'outro') {
      ctx.save();
      ctx.globalAlpha = 0.92;
      if (logoImg && logoImg.naturalWidth > 0) {
        const lh = isPortrait ? 46 : 44;
        const lw = (logoImg.naturalWidth / logoImg.naturalHeight) * lh;
        ctx.drawImage(logoImg, padX, isPortrait ? 58 : 48, lw, lh);
      }
      ctx.font = `600 ${isPortrait ? 15 : 14}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#DFB83A';
      ctx.textAlign = 'right';
      ctx.fillText('NAIROBI, KENYA', w - padX, isPortrait ? 86 : 75);
      ctx.restore();
    }

    // Scene-specific motion graphics
    ctx.save();
    ctx.globalAlpha = contentAlpha;
    const slideY = (1 - enterAlpha) * 28;

    if (active.scene.id === 'intro') {
      const centerY = h * 0.44 + slideY;
      if (logoImg && logoImg.naturalWidth > 0) {
        const lw = isPortrait ? Math.min(w * 0.72, 480) : Math.min(w * 0.4, 480);
        const lh = (logoImg.naturalHeight / logoImg.naturalWidth) * lw;
        ctx.drawImage(logoImg, (w - lw) / 2, centerY - lh * 0.68, lw, lh);
      }
      // Expanding gold hairline rule
      const ruleW = (isPortrait ? 200 : 280) * easeOutCubic(Math.min(1, localProgress / 0.35));
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 - ruleW / 2, centerY + (isPortrait ? 65 : 70));
      ctx.lineTo(w / 2 + ruleW / 2, centerY + (isPortrait ? 65 : 70));
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#DFB83A';
      ctx.font = `600 ${isPortrait ? 20 : 18}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        'NAIROBI’S PREMIER LUXURY REAL ESTATE',
        w / 2,
        centerY + (isPortrait ? 112 : 114)
      );

      ctx.fillStyle = '#F5F3EE';
      ctx.font = `600 ${isPortrait ? 48 : 54}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(
        'Find Your Dream Home in Kenya',
        w / 2,
        centerY + (isPortrait ? 176 : 178)
      );
    } else if (active.scene.id === 'westlands') {
      const baseBottom = isPortrait ? h - 290 : h - 185;
      drawLowerThird(
        ctx,
        padX,
        baseBottom + slideY,
        w - padX * 2,
        isPortrait,
        'WESTLANDS · PENTHOUSE',
        'Skyglass Skyline Penthouse',
        'KSh 85,000,000',
        '4 Beds  ·  5 Baths  ·  4,800 sq ft'
      );
    } else if (active.scene.id === 'karen-muthaiga') {
      const second = localProgress >= 0.5;
      const baseBottom = isPortrait ? h - 290 : h - 185;
      if (!second) {
        drawLowerThird(
          ctx,
          padX,
          baseBottom + slideY,
          w - padX * 2,
          isPortrait,
          'KAREN · EXCLUSIVE ESTATE',
          'Acacia Ridge Estate',
          'KSh 195,000,000',
          '6 Beds  ·  7 Baths  ·  1.2 Acres'
        );
      } else {
        drawLowerThird(
          ctx,
          padX,
          baseBottom,
          w - padX * 2,
          isPortrait,
          'MUTHAIGA · DIPLOMATIC GRADE',
          'The Diplomatic Colonnade',
          'KSh 310,000,000',
          '7 Beds  ·  9 Baths  ·  1.5 Acres'
        );
      }
    } else if (active.scene.id === 'runda-kilimani') {
      const second = localProgress >= 0.5;
      const baseBottom = isPortrait ? h - 290 : h - 185;
      if (!second) {
        drawLowerThird(
          ctx,
          padX,
          baseBottom + slideY,
          w - padX * 2,
          isPortrait,
          'RUNDA · OLD RUNDA ENCLAVE',
          'Palms Crescent Mansion',
          'KSh 240,000,000',
          '6 Beds  ·  8 Baths  ·  10,500 sq ft'
        );
      } else {
        drawLowerThird(
          ctx,
          padX,
          baseBottom,
          w - padX * 2,
          isPortrait,
          'KILIMANI · LAVINGTON · NYARI · RUAKA',
          'The Lenana Residence',
          'KSh 32,000,000',
          '3 Beds  ·  4 Baths  ·  Verified Title'
        );
      }
    } else if (active.scene.id === 'stats') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#DFB83A';
      ctx.font = `600 ${isPortrait ? 18 : 16}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('A DECADE OF EXCELLENCE', w / 2, (isPortrait ? 270 : 175) + slideY);

      ctx.fillStyle = '#F5F3EE';
      ctx.font = `600 ${isPortrait ? 58 : 62}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Proven Results in Nairobi', w / 2, (isPortrait ? 345 : 240) + slideY);

      const statsData = [
        { target: 10, suffix: '+', label: 'Years Experience' },
        { target: 500, suffix: '+', label: 'Properties Sold' },
        { target: 1000, suffix: '+', label: 'Happy Clients' },
        { target: 50, suffix: '+', label: 'Areas Covered' },
      ];
      const countRatio = easeOutCubic(Math.min(1, localProgress / 0.55));
      const cols = isPortrait ? 2 : 4;
      const gridW = w - padX * 2;
      const cellW = gridW / cols;
      const startY = isPortrait ? 470 : 350;
      const rowGap = isPortrait ? 195 : 150;

      statsData.forEach((st, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = padX + col * cellW + cellW / 2;
        const cy = startY + row * rowGap + slideY;
        const numVal = Math.round(st.target * countRatio);
        const formatted = numVal >= 1000 ? '1,000' : String(numVal);

        ctx.fillStyle = 'rgba(201,162,39,0.35)';
        ctx.fillRect(cx - 42, cy - 56, 84, 2);

        ctx.fillStyle = '#DFB83A';
        ctx.font = `600 ${isPortrait ? 72 : 68}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`${formatted}${st.suffix}`, cx, cy + 16);

        ctx.fillStyle = '#E5E2DB';
        ctx.font = `500 ${isPortrait ? 20 : 18}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(st.label, cx, cy + 56);
      });
    } else if (active.scene.id === 'services') {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#DFB83A';
      ctx.font = `600 ${isPortrait ? 18 : 16}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText('COMPREHENSIVE REAL ESTATE', w / 2, (isPortrait ? 235 : 165) + slideY);

      ctx.fillStyle = '#F5F3EE';
      ctx.font = `600 ${isPortrait ? 56 : 58}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Our Signature Services', w / 2, (isPortrait ? 306 : 228) + slideY);

      const servicesList = [
        '01.  Property Sales',
        '02.  Property Rentals',
        '03.  Property Management',
        '04.  Land Sales',
        '05.  Commercial Properties',
        '06.  Investment Advisory',
      ];
      const cols = isPortrait ? 1 : 2;
      const cellW = (w - padX * 2) / cols;
      const startY = isPortrait ? 405 : 310;
      const gapY = isPortrait ? 92 : 90;

      servicesList.forEach((label, idx) => {
        const appear = easeOutCubic(
          Math.max(0, Math.min(1, (localProgress - idx * 0.06) / 0.25))
        );
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = padX + col * cellW;
        const y = startY + row * gapY + (1 - appear) * 18;
        const boxW = cellW - (cols === 2 ? 22 : 0);

        ctx.save();
        ctx.globalAlpha = appear * contentAlpha;
        drawRoundedRect(ctx, x, y, boxW, 66, 6);
        ctx.fillStyle = 'rgba(15,15,14,0.78)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(201,162,39,0.42)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#F5F3EE';
        ctx.font = `600 ${isPortrait ? 24 : 22}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(label, x + 28, y + 41);
        ctx.restore();
      });
    } else if (active.scene.id === 'outro') {
      const topY = isPortrait ? 225 : 108;
      if (logoImg && logoImg.naturalWidth > 0) {
        const lw = isPortrait ? Math.min(w * 0.68, 430) : Math.min(w * 0.34, 400);
        const lh = (logoImg.naturalHeight / logoImg.naturalWidth) * lw;
        ctx.drawImage(logoImg, (w - lw) / 2, topY + slideY, lw, lh);
      }

      const ruleY = topY + (isPortrait ? 225 : 195) + slideY;
      ctx.strokeStyle = '#C9A227';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 110, ruleY);
      ctx.lineTo(w / 2 + 110, ruleY);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F5F3EE';
      ctx.font = `600 ${isPortrait ? 46 : 44}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Schedule Your Private Viewing', w / 2, ruleY + 62);

      // Green WhatsApp pill CTA
      const pillW = isPortrait ? 440 : 460;
      const pillH = isPortrait ? 68 : 60;
      const pillX = (w - pillW) / 2;
      const pillY = ruleY + 100;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fillStyle = '#25D366';
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${isPortrait ? 24 : 22}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(`WhatsApp  ·  ${CONTACT.phoneDisplay}`, w / 2, pillY + pillH * 0.63);

      // Both contact lines
      ctx.fillStyle = '#DFB83A';
      ctx.font = `600 ${isPortrait ? 22 : 20}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        `${CONTACT.contactPerson}  ·  ${CONTACT.phoneDisplay}`,
        w / 2,
        pillY + pillH + (isPortrait ? 64 : 52)
      );

      ctx.fillStyle = '#F5F3EE';
      ctx.font = `600 ${isPortrait ? 26 : 24}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        CONTACT.secondaryPhoneDisplay,
        w / 2,
        pillY + pillH + (isPortrait ? 106 : 88)
      );

      ctx.fillStyle = '#CFCAC0';
      ctx.font = `500 ${isPortrait ? 18 : 17}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        `${CONTACT.location}  ·  ${CONTACT.hours}`,
        w / 2,
        pillY + pillH + (isPortrait ? 152 : 126)
      );

      ctx.fillStyle = '#A9A49A';
      ctx.font = `500 ${isPortrait ? 16 : 15}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        'TikTok  ·  Instagram  ·  YouTube',
        w / 2,
        pillY + pillH + (isPortrait ? 194 : 160)
      );
    }
    ctx.restore();

    // Burned-in luxury captions overlay
    if (captionsRef.current) {
      ctx.save();
      const capFontSize = isPortrait ? 22 : 20;
      ctx.font = `500 ${capFontSize}px "Plus Jakarta Sans", sans-serif`;
      const maxCapW = w - padX * 2 - 48;
      const lines = wrapTextLines(ctx, active.scene.narration, maxCapW);
      const lineH = capFontSize * 1.42;
      const boxH = lines.length * lineH + 28;
      const boxW = Math.min(w - padX * 1.5, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 52);
      const bx = (w - boxW) / 2;
      const by = h - boxH - (isPortrait ? 74 : 46);

      drawRoundedRect(ctx, bx, by, boxW, boxH, 12);
      ctx.fillStyle = 'rgba(8,8,8,0.78)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,162,39,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F5F3EE';
      lines.forEach((line, idx) => {
        ctx.fillText(line, w / 2, by + 18 + capFontSize + idx * lineH - 4);
      });
      ctx.restore();
    }

    // Bottom edge golden progress line
    const overallPct = total > 0 ? clampedT / total : 0;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, h - 6, w, 6);
    ctx.fillStyle = '#C9A227';
    ctx.fillRect(0, h - 6, w * overallPct, 6);
  }, []);

  // Re-render current frame when format, captions, or assets update while paused
  useEffect(() => {
    renderFrame(currentTimeRef.current);
  }, [assetsReady, format, showCaptions, renderFrame]);

  // Helper: Draw luxury lower-third property card on video canvas
  function drawLowerThird(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    maxW: number,
    isPortrait: boolean,
    kicker: string,
    title: string,
    price: string,
    specs: string
  ) {
    const h = isPortrait ? 190 : 122;
    drawRoundedRect(ctx, x, y, maxW, h, 8);
    ctx.fillStyle = 'rgba(8,8,8,0.8)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,39,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#DFB83A';
    ctx.font = `600 ${isPortrait ? 16 : 14}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(kicker, x + 28, y + (isPortrait ? 40 : 32));

    ctx.fillStyle = '#F5F3EE';
    ctx.font = `600 ${isPortrait ? 42 : 36}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(title, x + 28, y + (isPortrait ? 90 : 72));

    if (isPortrait) {
      ctx.fillStyle = '#DFB83A';
      ctx.font = `700 28px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(price, x + 28, y + 132);

      ctx.fillStyle = '#CFCAC0';
      ctx.font = `500 18px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(specs, x + 28, y + 165);
    } else {
      ctx.fillStyle = '#CFCAC0';
      ctx.font = `500 16px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(specs, x + 28, y + 102);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#DFB83A';
      ctx.font = `700 30px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(price, x + maxW - 28, y + 72);
    }
  }

  // Master playback loop
  const runAnimationLoop = useCallback(
    (onFinish?: () => void) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);

      const tick = () => {
        if (!isPlayingRef.current) return;
        const ctx = audioCtxRef.current;
        const elapsed = ctx
          ? ctx.currentTime - playbackStartCtxTimeRef.current
          : 0;
        const nextT = playbackStartOffsetRef.current + elapsed;

        if (nextT >= durationRef.current) {
          currentTimeRef.current = durationRef.current;
          setCurrentTime(durationRef.current);
          renderFrame(durationRef.current);
          isPlayingRef.current = false;
          setIsPlaying(false);
          stopAudioNodes();
          if (onFinish) onFinish();
          return;
        }

        currentTimeRef.current = nextT;
        setCurrentTime(nextT);
        if (isExportingRef.current) {
          setExportProgress(Math.round((nextT / durationRef.current) * 100));
        }
        renderFrame(nextT);
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [renderFrame, stopAudioNodes]
  );

  const startPlayback = useCallback(
    async (
      offsetSec: number,
      extraDestination?: AudioNode,
      onFinish?: () => void
    ) => {
      const ctx = ensureAudioContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      stopAudioNodes();

      // Load real studio voiceover if not yet loaded for this voice
      let buffer = audioBufferRef.current;
      if (!buffer || loadedVoice !== voice) {
        buffer = await loadVoiceover(voice);
      }

      const startOffset =
        offsetSec >= durationRef.current - 0.15 ? 0 : Math.max(0, offsetSec);

      // Start gentle ambient luxury pad
      startAmbientPad(extraDestination);

      // Start Gemini TTS studio WAV track synced to startOffset
      if (buffer) {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(masterGainRef.current!);
        if (extraDestination) {
          src.connect(extraDestination);
        }
        src.start(0, Math.min(startOffset, buffer.duration - 0.05));
        voiceSourceRef.current = src;
      }

      playbackStartOffsetRef.current = startOffset;
      playbackStartCtxTimeRef.current = ctx.currentTime;
      currentTimeRef.current = startOffset;
      isPlayingRef.current = true;
      setIsPlaying(true);
      setCurrentTime(startOffset);
      runAnimationLoop(onFinish);
    },
    [
      ensureAudioContext,
      loadVoiceover,
      loadedVoice,
      voice,
      runAnimationLoop,
      startAmbientPad,
      stopAudioNodes,
    ]
  );

  const pausePlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopAudioNodes();
  }, [stopAudioNodes]);

  const handleTogglePlay = async () => {
    if (isExporting) return;
    if (isPlaying) {
      pausePlayback();
    } else {
      await startPlayback(currentTimeRef.current);
    }
  };

  const handleRestart = async () => {
    if (isExporting) return;
    pausePlayback();
    await startPlayback(0);
  };

  const handleSeek = async (targetTime: number) => {
    if (isExporting) return;
    const clamped = Math.max(0, Math.min(durationRef.current, targetTime));
    currentTimeRef.current = clamped;
    setCurrentTime(clamped);
    renderFrame(clamped);
    if (isPlaying) {
      await startPlayback(clamped);
    }
  };

  const handleVoiceChange = async (newVoice: VoiceOption) => {
    if (isExporting || newVoice === voice) return;
    pausePlayback();
    setVoice(newVoice);
    audioBufferRef.current = null;
    audioBase64Ref.current = null;
    setLoadedVoice(null);
    setVoiceReady(false);
    setVoiceError(null);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    renderFrame(0);
  };

  const handleDownloadAudio = async () => {
    if (!audioBase64Ref.current || loadedVoice !== voice) {
      const buf = await loadVoiceover(voice);
      if (!buf || !audioBase64Ref.current) return;
    }
    const binary = atob(audioBase64Ref.current);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crisp-international-voiceover-${voice.toLowerCase()}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportVideo = async () => {
    if (isExporting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined') {
      setVoiceError('Video recording is not supported in this browser.');
      return;
    }

    pausePlayback();
    setExportProgress(0);
    setIsExporting(true);
    isExportingRef.current = true;

    const ctx = ensureAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // Ensure studio voiceover WAV is ready before starting recording
    if (!audioBufferRef.current || loadedVoice !== voice) {
      await loadVoiceover(voice);
    }

    const audioDest = ctx.createMediaStreamDestination();
    const canvasStream = canvas.captureStream(30);
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const mimeCandidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    const recorder = new MediaRecorder(
      combinedStream,
      mimeType ? { mimeType, videoBitsPerSecond: 4_500_000 } : undefined
    );
    mediaRecorderRef.current = recorder;

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportProgress(0);
      if (chunks.length > 0) {
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `crisp-international-promo-${
          format === '9:16' ? '9x16-reels' : '16x9-youtube'
        }.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
      // Reconnect musicGain back cleanly to master
      if (musicGainRef.current && masterGainRef.current) {
        musicGainRef.current.disconnect();
        musicGainRef.current.connect(masterGainRef.current);
      }
    };

    recorder.start(250);
    await startPlayback(0, audioDest, () => {
      window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      }, 200);
    });
  };

  const handleSaveAudioToDrive = async () => {
    setVoiceError(null);
    setDriveSavedMsg(null);
    setSavingToDrive(true);
    try {
      if (!audioBase64Ref.current || loadedVoice !== voice) {
        const buf = await loadVoiceover(voice);
        if (!buf || !audioBase64Ref.current) {
          setSavingToDrive(false);
          return;
        }
      }

      let accessToken = getAccessToken();
      if (!accessToken) {
        const authResult = await googleSignIn();
        accessToken = authResult.accessToken;
      }

      const binary = atob(audioBase64Ref.current);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'audio/wav' });
      const fileName = `crisp-international-voiceover-${voice.toLowerCase()}.wav`;
      await uploadFileToDrive(accessToken, blob, fileName, 'audio/wav', 'root');
      setDriveSavedMsg(`Saved "${fileName}" to your Google Drive.`);
    } catch (err: unknown) {
      setVoiceError(
        err instanceof Error
          ? err.message
          : 'Could not save audio to Google Drive.'
      );
    } finally {
      setSavingToDrive(false);
    }
  };

  const handleCancelExport = () => {
    pausePlayback();
    isExportingRef.current = false;
    setIsExporting(false);
    setExportProgress(0);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopAudioNodes();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudioNodes]);

  const timings = getSceneTimings(duration);
  const activeSceneIdx = Math.max(
    0,
    timings.findIndex((item) => currentTime >= item.start && currentTime < item.end)
  );
  const activeScene =
    currentTime >= duration - 0.05 ? SCENES[SCENES.length - 1] : timings[activeSceneIdx].scene;

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F3EE] flex flex-col">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 bg-[#080808]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Return to Crisp International Properties home"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded-sm"
          >
            <BrandLogo size="sm" />
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenDrive}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E5E2DB] hover:text-[#C9A227] border border-white/15 hover:border-[#C9A227]/50 rounded-full transition-colors whitespace-nowrap"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Drive Vault</span>
            </button>

            <button
              type="button"
              onClick={onOpenSocialHub}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E5E2DB] hover:text-[#C9A227] border border-white/15 hover:border-[#C9A227]/50 rounded-full transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Social Hub</span>
            </button>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Full Website</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Heading + Format & Voice Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-2">
              Brand Promo Film
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.08]">
              Crisp Video Showcase with Audio Explanation
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-[#A9A49A] max-w-2xl leading-relaxed">
              Watch your luxury real estate promo video with studio voiceover
              narration, switch between vertical (TikTok / Reels / WhatsApp Status)
              and widescreen (YouTube), and export the video or audio file directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Aspect Format Toggle */}
            <div
              className="inline-flex items-center p-1 bg-[#141413] border border-white/10 rounded-full"
              role="group"
              aria-label="Video aspect ratio"
            >
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setFormat('9:16')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  format === '9:16'
                    ? 'bg-[#C9A227] text-[#080808]'
                    : 'text-[#CFCAC0] hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                9:16 Reels
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setFormat('16:9')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  format === '16:9'
                    ? 'bg-[#C9A227] text-[#080808]'
                    : 'text-[#CFCAC0] hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                16:9 YouTube
              </button>
            </div>

            {/* Narrator Voice Toggle */}
            <div
              className="inline-flex items-center p-1 bg-[#141413] border border-white/10 rounded-full"
              role="group"
              aria-label="Narrator voice"
            >
              <button
                type="button"
                disabled={isExporting || voiceLoading}
                onClick={() => handleVoiceChange('Charon')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  voice === 'Charon'
                    ? 'bg-white text-[#080808]'
                    : 'text-[#CFCAC0] hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Male Narrator
              </button>
              <button
                type="button"
                disabled={isExporting || voiceLoading}
                onClick={() => handleVoiceChange('Kore')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  voice === 'Kore'
                    ? 'bg-white text-[#080808]'
                    : 'text-[#CFCAC0] hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Female Narrator
              </button>
            </div>
          </div>
        </div>

        {/* Error Notice if Voiceover API Fails */}
        {voiceError && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 bg-[#261611] border border-[#9E4E34]/60 rounded-sm text-sm text-[#F5D6C6]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#E88A65]" />
              <div>
                <p className="font-semibold">Studio voiceover unavailable</p>
                <p className="text-xs text-[#E4C2B2] mt-0.5">{voiceError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadVoiceover(voice)}
              className="px-4 py-2 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full whitespace-nowrap shrink-0"
            >
              Retry Audio
            </button>
          </div>
        )}

        {/* Main Studio Layout: Video Canvas + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Player Stage */}
          <div className="lg:col-span-8 flex flex-col items-center bg-[#10100F] border border-white/10 p-5 sm:p-8">
            {/* Responsive Canvas Frame */}
            <div
              className={`relative w-full mx-auto bg-black border border-[#C9A227]/35 shadow-2xl shadow-black/70 overflow-hidden ${
                format === '9:16'
                  ? 'max-w-[360px] aspect-[9/16]'
                  : 'max-w-full aspect-[16/9]'
              }`}
            >
              <canvas
                ref={canvasRef}
                width={canvasWidth}
                height={canvasHeight}
                className="w-full h-full block"
              />

              {/* Center Overlay Play / Loading Button when paused */}
              {(!isPlaying || voiceLoading) && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={voiceLoading || isExporting}
                  aria-label={voiceLoading ? 'Generating studio voiceover' : 'Play promo video with audio'}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/30 hover:bg-black/20 transition-colors focus-visible:outline-none"
                >
                  <span className="w-20 h-20 rounded-full bg-[#C9A227] hover:bg-[#DFB83A] text-[#080808] flex items-center justify-center shadow-2xl shadow-black/60 transition-transform hover:scale-105">
                    {voiceLoading ? (
                      <Loader2 className="w-8 h-8 animate-spin" />
                    ) : (
                      <Play className="w-8 h-8 ml-1 fill-current" />
                    )}
                  </span>
                  <span className="px-4 py-1.5 rounded-full bg-black/75 border border-[#C9A227]/40 text-xs font-semibold text-[#F5F3EE] tracking-wide">
                    {voiceLoading
                      ? 'Preparing studio narration...'
                      : currentTime > 0.2
                        ? 'Resume Video & Audio'
                        : 'Play Video with Audio'}
                  </span>
                </button>
              )}

              {/* Export Recording Banner */}
              {isExporting && (
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 px-4 py-2.5 bg-black/85 border border-[#C9A227]/60 rounded-full text-xs text-white">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    Recording video · {exportProgress}%
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelExport}
                    className="text-[#C9A227] hover:text-white font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Timeline Scrubber */}
            <div className="w-full mt-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#CFCAC0] tabular-nums">
                <span>
                  {formatTime(currentTime)}{' '}
                  <span className="text-white/35">/ {formatTime(duration)}</span>
                </span>
                <span className="text-[#C9A227] font-medium">
                  {activeScene.shortLabel} · {activeScene.title}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={currentTime}
                disabled={isExporting}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                aria-label="Scrub video timeline"
                className="w-full h-1.5 bg-white/15 rounded-full appearance-none cursor-pointer accent-[#C9A227]"
              />
            </div>

            {/* Player Controls Row */}
            <div className="w-full mt-5 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={voiceLoading || isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  {voiceLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={voiceLoading || isExporting}
                  aria-label="Restart video"
                  className="w-10 h-10 rounded-full border border-white/15 hover:border-[#C9A227] text-[#F5F3EE] flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                    muted
                      ? 'border-red-400/60 text-red-300'
                      : 'border-white/15 hover:border-[#C9A227] text-[#F5F3EE]'
                  }`}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCaptions((c) => !c)}
                  aria-label="Toggle captions"
                  title="Toggle Subtitles"
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                    showCaptions
                      ? 'border-[#C9A227] text-[#C9A227]'
                      : 'border-white/15 text-[#A9A49A] hover:text-white'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setMusicEnabled((m) => !m)}
                  aria-label="Toggle ambient music pad"
                  title="Toggle Ambient Music"
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                    musicEnabled
                      ? 'border-[#C9A227] text-[#C9A227]'
                      : 'border-white/15 text-[#A9A49A] hover:text-white'
                  }`}
                >
                  <Music className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadAudio}
                  disabled={voiceLoading || isExporting}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] hover:text-[#DFB83A] rounded-full transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  Audio (.wav)
                </button>

                <button
                  type="button"
                  onClick={handleSaveAudioToDrive}
                  disabled={voiceLoading || isExporting || savingToDrive}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F5F3EE] border border-[#C9A227]/50 hover:bg-[#C9A227]/15 rounded-full transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  {savingToDrive ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : driveSavedMsg ? (
                    <Check className="w-3.5 h-3.5 text-[#25D366]" />
                  ) : (
                    <HardDrive className="w-3.5 h-3.5 text-[#C9A227]" />
                  )}
                  {savingToDrive ? 'Saving...' : 'Save to Drive'}
                </button>

                <button
                  type="button"
                  onClick={handleExportVideo}
                  disabled={voiceLoading || isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <Film className="w-3.5 h-3.5" />
                  {isExporting ? `Recording ${exportProgress}%` : 'Download Video (.webm)'}
                </button>
              </div>
              {driveSavedMsg && (
                <p className="w-full text-xs text-[#7CE5A5]">{driveSavedMsg}</p>
              )}
            </div>
          </div>

          {/* Right Column: Scene Storyboard & Voiceover Script */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#10100F] border border-white/10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
                  Video Scenes & Script
                </h2>
                <span className="text-xs text-[#C9A227] tabular-nums">
                  {voiceReady ? 'Studio Voice Ready' : '7 Scenes'}
                </span>
              </div>

              <ol className="space-y-3">
                {timings.map((item) => {
                  const isActive = item.scene.id === activeScene.id;
                  return (
                    <li key={item.scene.id}>
                      <button
                        type="button"
                        disabled={isExporting}
                        onClick={() => handleSeek(item.start)}
                        className={`w-full text-left p-4 border transition-colors ${
                          isActive
                            ? 'bg-[#1A1812] border-[#C9A227]/60'
                            : 'bg-[#0C0C0B] border-white/8 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className={`text-xs font-semibold tracking-wide ${
                              isActive ? 'text-[#DFB83A]' : 'text-[#C9A227]/80'
                            }`}
                          >
                            {item.scene.shortLabel} · {item.scene.title}
                          </span>
                          <span className="text-[11px] text-[#A9A49A] tabular-nums shrink-0">
                            {formatTime(item.start)}
                          </span>
                        </div>
                        <p className="text-xs text-[#CFCAC0] leading-relaxed">
                          “{item.scene.narration}”
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
