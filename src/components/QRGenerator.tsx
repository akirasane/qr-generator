import { useEffect, useRef, useState } from 'react';
import type QRCodeStyling from 'qr-code-styling';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size';
import type { FilePondFile } from 'filepond';
import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.min.css';

registerPlugin(FilePondPluginImagePreview, FilePondPluginFileValidateType, FilePondPluginFileValidateSize);

type DotType = 'square' | 'dots' | 'rounded' | 'extra-rounded' | 'classy' | 'classy-rounded';
type CornerSquareType = 'square' | 'dot' | 'extra-rounded';
type CornerDotType = 'square' | 'dot';

interface Style {
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  useGradient: boolean;
  color: string;
  color2: string;
  gradientRotation: number; // degrees
  cornerColor: string;
  cornerDotColor: string;
  bg: string;
}

const PRESETS: Record<string, Style> = {
  Classic: { dotType: 'square', cornerSquareType: 'square', cornerDotType: 'square', useGradient: false, color: '#000000', color2: '#000000', gradientRotation: 0, cornerColor: '#000000', cornerDotColor: '#000000', bg: '#ffffff' },
  Rounded: { dotType: 'rounded', cornerSquareType: 'extra-rounded', cornerDotType: 'dot', useGradient: false, color: '#1e293b', color2: '#1e293b', gradientRotation: 0, cornerColor: '#1e293b', cornerDotColor: '#1e293b', bg: '#ffffff' },
  Dots: { dotType: 'dots', cornerSquareType: 'dot', cornerDotType: 'dot', useGradient: false, color: '#7c3aed', color2: '#7c3aed', gradientRotation: 0, cornerColor: '#5b21b6', cornerDotColor: '#5b21b6', bg: '#ffffff' },
  Ocean: { dotType: 'rounded', cornerSquareType: 'extra-rounded', cornerDotType: 'dot', useGradient: true, color: '#0ea5e9', color2: '#1d4ed8', gradientRotation: 45, cornerColor: '#1d4ed8', cornerDotColor: '#0ea5e9', bg: '#ffffff' },
  Sunset: { dotType: 'classy-rounded', cornerSquareType: 'extra-rounded', cornerDotType: 'dot', useGradient: true, color: '#f97316', color2: '#db2777', gradientRotation: 135, cornerColor: '#db2777', cornerDotColor: '#f97316', bg: '#fff7ed' },
  Night: { dotType: 'classy', cornerSquareType: 'square', cornerDotType: 'square', useGradient: false, color: '#e2e8f0', color2: '#e2e8f0', gradientRotation: 0, cornerColor: '#38bdf8', cornerDotColor: '#38bdf8', bg: '#0f172a' },
};

const DOT_TYPES: DotType[] = ['square', 'dots', 'rounded', 'extra-rounded', 'classy', 'classy-rounded'];
const CORNER_SQUARE_TYPES: CornerSquareType[] = ['square', 'dot', 'extra-rounded'];
const CORNER_DOT_TYPES: CornerDotType[] = ['square', 'dot'];
const FORMATS = ['png', 'svg', 'jpeg', 'webp'] as const;
const SIZE = 300;

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100 disabled:text-slate-400';
const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1 shadow-sm"
    />
  );
}

export default function QRGenerator() {
  const [text, setText] = useState('https://example.com');
  const [style, setStyle] = useState<Style>(PRESETS.Rounded);
  const [preset, setPreset] = useState('Rounded');
  const [logo, setLogo] = useState<string | undefined>();
  const [logoSize, setLogoSize] = useState(0.3);
  const [logoMargin, setLogoMargin] = useState(6);
  const [hideDots, setHideDots] = useState(true);
  const [format, setFormat] = useState<(typeof FORMATS)[number]>('png');
  const [ec, setEc] = useState<'L' | 'M' | 'Q' | 'H'>('Q');
  const [showCaption, setShowCaption] = useState(false);
  const [caption, setCaption] = useState('My Name');
  const [capSize, setCapSize] = useState(20); // px at preview scale
  const [capColor, setCapColor] = useState('#000000');
  const [capBold, setCapBold] = useState(true);

  const boxRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const [ready, setReady] = useState(false);

  const set = <K extends keyof Style>(k: K, v: Style[K]) => {
    setStyle((s) => ({ ...s, [k]: v }));
    setPreset('Custom');
  };

  const buildOptions = () => ({
    width: SIZE,
    height: SIZE,
    type: 'svg' as const,
    data: text || ' ',
    image: logo,
    margin: 8,
    // a logo covers part of the code, so use the highest error correction
    qrOptions: { errorCorrectionLevel: logo ? ('H' as const) : ec },
    imageOptions: { hideBackgroundDots: hideDots, imageSize: logoSize, margin: logoMargin, crossOrigin: 'anonymous' },
    dotsOptions: style.useGradient
      ? {
          type: style.dotType,
          gradient: {
            type: 'linear' as const,
            rotation: (style.gradientRotation * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: style.color },
              { offset: 1, color: style.color2 },
            ],
          },
        }
      : { type: style.dotType, color: style.color },
    cornersSquareOptions: { type: style.cornerSquareType, color: style.cornerColor },
    cornersDotOptions: { type: style.cornerDotType, color: style.cornerDotColor },
    backgroundOptions: { color: style.bg },
  });

  // create once (client only)
  useEffect(() => {
    let cancelled = false;
    import('qr-code-styling').then(({ default: QRCodeStyling }) => {
      if (cancelled || !boxRef.current) return;
      qrRef.current = new QRCodeStyling(buildOptions());
      qrRef.current.append(boxRef.current);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // update on any change
  useEffect(() => {
    qrRef.current?.update(buildOptions());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, text, style, logo, logoSize, logoMargin, hideDots, ec]);

  const onLogo = (files: FilePondFile[]) => {
    const file = files[0]?.file;
    if (!file) return setLogo(undefined);
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(file);
  };

  const save = (blob: Blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `qrcode.${format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const download = async () => {
    const withCaption = showCaption && caption.trim() !== '';
    if (!withCaption) {
      qrRef.current?.download({ name: 'qrcode', extension: format });
      return;
    }
    // export at high resolution, then add the caption underneath
    const { default: QR } = await import('qr-code-styling');
    const S = 1024;
    const k = S / SIZE;
    const fontPx = capSize * k;
    const capH = Math.round(fontPx * 1.9);
    const big = new QR({ ...buildOptions(), width: S, height: S, type: format === 'svg' ? 'svg' : 'canvas' });
    const raw = (await big.getRawData(format)) as Blob | null;
    if (!raw) return;
    const weight = capBold ? 700 : 400;
    const text = caption.trim();

    if (format === 'svg') {
      const inner = (await raw.text()).replace(/<\?xml[^>]*\?>/, '');
      const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S + capH}" viewBox="0 0 ${S} ${S + capH}">` +
        `<rect width="100%" height="100%" fill="${style.bg}"/>${inner}` +
        `<text x="${S / 2}" y="${S + capH * 0.6}" text-anchor="middle" font-family="system-ui, sans-serif" ` +
        `font-size="${fontPx}" font-weight="${weight}" fill="${capColor}">${esc}</text></svg>`;
      save(new Blob([svg], { type: 'image/svg+xml' }));
      return;
    }

    const img = await createImageBitmap(raw);
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S + capH;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, S, S);
    // shrink long text so it fits the width
    let px = fontPx;
    const font = (n: number) => `${weight} ${n}px system-ui, sans-serif`;
    ctx.font = font(px);
    const maxW = S * 0.92;
    const w = ctx.measureText(text).width;
    if (w > maxW) {
      px = (px * maxW) / w;
      ctx.font = font(px);
    }
    ctx.fillStyle = capColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, S / 2, S + capH * 0.45);
    const mime = format === 'png' ? 'image/png' : `image/${format}`;
    canvas.toBlob((b) => b && save(b), mime, 0.95);
  };

  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8">
      <header className="mb-6 text-center">
        <h1 className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
          QR Code Generator
        </h1>
        <p className="mt-1 text-sm text-slate-500">Style it, add your logo, download.</p>
      </header>
      <div className="grid gap-6 md:grid-cols-[1fr_340px]">
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 md:p-6">

        <Field label="Text or URL">
          <textarea className={inputCls + ' h-24'} value={text} onChange={(e) => setText(e.target.value)} />
        </Field>

        <div>
          <label className={labelCls}>Presets</label>
          <div className="flex flex-wrap gap-2">
            {Object.keys(PRESETS).map((name) => (
              <button
                key={name}
                onClick={() => {
                  setStyle(PRESETS[name]);
                  setPreset(name);
                }}
                className={`rounded-full border px-3 py-1 text-sm transition ${
                  preset === name
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow'
                    : 'border-slate-300 bg-white hover:border-indigo-400 hover:text-indigo-600'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Dot shape">
            <select className={inputCls} value={style.dotType} onChange={(e) => set('dotType', e.target.value as DotType)}>
              {DOT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Error correction">
            <select className={inputCls} value={logo ? 'H' : ec} disabled={!!logo} onChange={(e) => setEc(e.target.value as typeof ec)}>
              {['L', 'M', 'Q', 'H'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Corner frame">
            <select className={inputCls} value={style.cornerSquareType} onChange={(e) => set('cornerSquareType', e.target.value as CornerSquareType)}>
              {CORNER_SQUARE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Corner dot">
            <select className={inputCls} value={style.cornerDotType} onChange={(e) => set('cornerDotType', e.target.value as CornerDotType)}>
              {CORNER_DOT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={style.useGradient ? 'Gradient start' : 'Dot color'}>
            <ColorInput value={style.color} onChange={(v) => set('color', v)} />
          </Field>
          {style.useGradient && (
            <Field label="Gradient end">
              <ColorInput value={style.color2} onChange={(v) => set('color2', v)} />
            </Field>
          )}
          <Field label="Corner frame">
            <ColorInput value={style.cornerColor} onChange={(v) => set('cornerColor', v)} />
          </Field>
          <Field label="Corner dot">
            <ColorInput value={style.cornerDotColor} onChange={(v) => set('cornerDotColor', v)} />
          </Field>
          <Field label="Background">
            <ColorInput value={style.bg} onChange={(v) => set('bg', v)} />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={style.useGradient} onChange={(e) => set('useGradient', e.target.checked)} />
          Use gradient
        </label>
        {style.useGradient && (
          <Field label={`Gradient angle: ${style.gradientRotation}°`}>
            <input type="range" min={0} max={360} value={style.gradientRotation} onChange={(e) => set('gradientRotation', +e.target.value)} className="w-full" />
          </Field>
        )}

        <div className="space-y-3 border-t border-slate-200 pt-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={showCaption} onChange={(e) => setShowCaption(e.target.checked)} />
            Show name / text below QR
          </label>
          {showCaption && (
            <>
              <Field label="Caption">
                <input className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={`Size: ${capSize}px`}>
                  <input type="range" min={10} max={48} value={capSize} onChange={(e) => setCapSize(+e.target.value)} className="w-full" />
                </Field>
                <Field label="Color">
                  <ColorInput value={capColor} onChange={setCapColor} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={capBold} onChange={(e) => setCapBold(e.target.checked)} />
                Bold
              </label>
            </>
          )}
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-4">
          <label className={labelCls}>Logo</label>
          <FilePond
            allowMultiple={false}
            acceptedFileTypes={['image/*']}
            maxFileSize="2MB"
            imagePreviewHeight={90}
            credits={false}
            labelIdle='Drag &amp; drop your logo or <span class="filepond--label-action">Browse</span>'
            onupdatefiles={onLogo}
          />
          {logo && (
            <>
              <Field label={`Logo size: ${Math.round(logoSize * 100)}%`}>
                <input type="range" min={0.1} max={0.5} step={0.01} value={logoSize} onChange={(e) => setLogoSize(+e.target.value)} className="w-full" />
              </Field>
              <Field label={`Logo margin: ${logoMargin}px`}>
                <input type="range" min={0} max={20} value={logoMargin} onChange={(e) => setLogoMargin(+e.target.value)} className="w-full" />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={hideDots} onChange={(e) => setHideDots(e.target.checked)} />
                Clear dots behind logo
              </label>
            </>
          )}
        </div>
      </section>

      <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 md:sticky md:top-8">
        <div className="overflow-hidden rounded-xl ring-1 ring-slate-200" style={{ background: style.bg }}>
          <div ref={boxRef} className="flex justify-center" />
          {showCaption && caption.trim() !== '' && (
            <div
              className="break-words px-3 pb-3 text-center"
              style={{ color: capColor, fontSize: capSize, fontWeight: capBold ? 700 : 400, lineHeight: 1.2 }}
            >
              {caption}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            {FORMATS.map((f) => <option key={f} value={f}>{f.toUpperCase()}</option>)}
          </select>
          <button onClick={download} className="rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-2 text-sm font-semibold text-white shadow transition hover:opacity-90 active:scale-95">
            Download
          </button>
        </div>
      </aside>
      </div>
    </main>
  );
}
