"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CodeShowcase } from "@/components/ui/CodeShowcase/CodeShowcase";
import { Typography } from "@/components/ui/Typography";

// ─── Tooltip ────────────────────────────────────────────────────────────────
function Tooltip({ title, description, children }: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), 300);
  };
  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
  };

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50 w-56 pointer-events-none">
          <div className="bg-slate-900 text-white rounded-xl px-3.5 py-2.5 shadow-xl text-left animate-[tooltipIn_0.15s_ease-out]">
            <p className="text-[11px] font-bold mb-0.5 text-white">{title}</p>
            <p className="text-[10px] leading-relaxed text-slate-300">{description}</p>
          </div>
          {/* Arrow */}
          <div className="flex justify-center">
            <div className="w-2.5 h-2.5 bg-slate-900 rotate-45 -mt-[5px] rounded-[2px]" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClampCalculatorClient() {
  const [minValue, setMinValue] = useState(1);
  const [minValueUnit, setMinValueUnit] = useState<'px' | 'rem'>('rem');
  const [maxValue, setMaxValue] = useState(2);
  const [maxValueUnit, setMaxValueUnit] = useState<'px' | 'rem'>('rem');
  const [minScreen, setMinScreen] = useState(390);
  const [minScreenUnit, setMinScreenUnit] = useState<'px' | 'rem'>('px');
  const [maxScreen, setMaxScreen] = useState(1440);
  const [maxScreenUnit, setMaxScreenUnit] = useState<'px' | 'rem'>('px');
  const [rootFontSize, setRootFontSize] = useState(16);
  const [outputUnit, setOutputUnit] = useState<'px' | 'rem'>('rem');
  const [displayFormat, setDisplayFormat] = useState<'full' | 'pure'>('full');
  const [fluidUnit, setFluidUnit] = useState<'vw' | 'cqw'>('vw');
  // autoCopy starts false (SSR-safe); real value is loaded from localStorage on mount
  const [autoCopy, setAutoCopy] = useState(false);
  const [autoCopyReady, setAutoCopyReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Read stored preference on mount (client-only)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('clamp-calc-autocopy');
      setAutoCopy(stored !== null ? stored === 'true' : true);
    } catch {
      setAutoCopy(true);
    }
    setAutoCopyReady(true);
  }, []);

  // Persist autoCopy preference (only after mount read is done)
  useEffect(() => {
    if (!autoCopyReady) return;
    try {
      localStorage.setItem('clamp-calc-autocopy', String(autoCopy));
    } catch { /* ignore */ }
  }, [autoCopy, autoCopyReady]);

  const handleUnitToggle = (value: number, unit: 'px' | 'rem', setter: (v: number) => void, setUnit: (u: 'px' | 'rem') => void) => {
    const newUnit = unit === 'px' ? 'rem' : 'px';
    if (newUnit === 'rem') {
      setter(value / rootFontSize);
    } else {
      setter(value * rootFontSize);
    }
    setUnit(newUnit);
  };

  const formatNum = (num: number) => {
    return parseFloat(num.toFixed(4));
  };

  const displayedResults = useMemo(() => {
    const minScrPx = minScreenUnit === 'rem' ? minScreen * rootFontSize : minScreen;
    const maxScrPx = maxScreenUnit === 'rem' ? maxScreen * rootFontSize : maxScreen;

    if (maxScrPx === minScrPx) return { full: "", pure: "" };

    const minInPx = minValueUnit === 'rem' ? minValue * rootFontSize : minValue;
    const maxInPx = maxValueUnit === 'rem' ? maxValue * rootFontSize : maxValue;

    const slope = (maxInPx - minInPx) / (maxScrPx - minScrPx);
    const interceptPx = minInPx - slope * minScrPx;

    const vw = slope * 100;
    const interceptRem = interceptPx / rootFontSize;
    const minRem = minInPx / rootFontSize;
    const maxRem = maxInPx / rootFontSize;

    const minPart = outputUnit === 'rem' ? `${formatNum(minRem)}rem` : `${formatNum(minInPx)}px`;
    const maxPart = outputUnit === 'rem' ? `${formatNum(maxRem)}rem` : `${formatNum(maxInPx)}px`;
    const interceptValue = outputUnit === 'rem' ? formatNum(interceptRem) : formatNum(interceptPx);
    const interceptUnitStr = outputUnit === 'rem' ? 'rem' : 'px';

    const interceptPart = interceptValue === 0 ? "" : `${interceptValue}${interceptUnitStr} + `;
    const clampStr = `clamp(${minPart}, ${interceptPart}${formatNum(vw)}${fluidUnit}, ${maxPart})`;

    return {
      full: `font-size: ${clampStr};`,
      pure: clampStr
    };
  }, [minValue, minValueUnit, maxValue, maxValueUnit, minScreen, minScreenUnit, maxScreen, maxScreenUnit, rootFontSize, outputUnit, fluidUnit]);

  const handleInputChange = (setter: (val: number) => void) => (val: number) => {
    setter(val);
  };

  const activeResult = displayFormat === 'full' ? displayedResults.full : displayedResults.pure;


  useEffect(() => {
    if (!autoCopyReady || !autoCopy || !activeResult) return;
    navigator.clipboard.writeText(activeResult).then(() => {
      setCopied(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 1500);
    });
  }, [activeResult, autoCopy, autoCopyReady]);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-start p-4 sm:p-8 lg:p-12">


      <div className="w-full max-w-5xl space-y-6">
        <div className="text-center space-y-3">
          <Typography variant="h3" className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            CSS Clamp Calculator
          </Typography>
          <Typography variant="p" className="text-base text-slate-500 max-w-2xl mx-auto">
            Generate fluid typography by specifying values in px or rem. Click on the unit label next to each input to convert and toggle units individually.
          </Typography>
        </div>

        <div className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/60 border border-slate-100 p-6 sm:p-10 space-y-8">



          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-8">
              <Typography variant="h5" className="text-sm font-bold text-slate-800 border-l-4 border-primary pl-4 uppercase tracking-widest">
                Target Values
              </Typography>
              <InputField
                label="Minimum Value"
                value={minValue}
                onChange={handleInputChange(setMinValue)}
                unit={minValueUnit}
                onUnitToggle={() => handleUnitToggle(minValue, minValueUnit, setMinValue, setMinValueUnit)}
                unitTooltip={{ title: `Switch to ${minValueUnit === 'px' ? 'rem' : 'px'}`, description: minValueUnit === 'px' ? 'Convert to rem — rem values scale with the root font size and respect user browser settings.' : 'Convert to px — fixed pixel values, useful for precise control.' }}
              />
              <InputField
                label="Maximum Value"
                value={maxValue}
                onChange={handleInputChange(setMaxValue)}
                unit={maxValueUnit}
                onUnitToggle={() => handleUnitToggle(maxValue, maxValueUnit, setMaxValue, setMaxValueUnit)}
                unitTooltip={{ title: `Switch to ${maxValueUnit === 'px' ? 'rem' : 'px'}`, description: maxValueUnit === 'px' ? 'Convert to rem — rem values scale with the root font size and respect user browser settings.' : 'Convert to px — fixed pixel values, useful for precise control.' }}
              />
            </div>

            <div className="space-y-8">
              <Typography variant="h5" className="text-sm font-bold text-slate-800 border-l-4 border-primary-grey pl-4 uppercase tracking-widest">
                Viewport Range
              </Typography>
              <InputField
                label="Min Viewport Width"
                value={minScreen}
                onChange={handleInputChange(setMinScreen)}
                unit={minScreenUnit}
                onUnitToggle={() => handleUnitToggle(minScreen, minScreenUnit, setMinScreen, setMinScreenUnit)}
                unitTooltip={{ title: `Switch to ${minScreenUnit === 'px' ? 'rem' : 'px'}`, description: 'The smallest viewport at which the min font size applies. Below this width, the font stays at its minimum value.' }}
              />
              <InputField
                label="Max Viewport Width"
                value={maxScreen}
                onChange={handleInputChange(setMaxScreen)}
                unit={maxScreenUnit}
                onUnitToggle={() => handleUnitToggle(maxScreen, maxScreenUnit, setMaxScreen, setMaxScreenUnit)}
                unitTooltip={{ title: `Switch to ${maxScreenUnit === 'px' ? 'rem' : 'px'}`, description: 'The largest viewport at which the max font size applies. Above this width, the font stops growing and stays at its maximum value.' }}
              />
            </div>

            <div className="space-y-8">
              <Typography variant="h5" className="text-sm font-bold text-slate-800 border-l-4 border-slate-300 pl-4 uppercase tracking-widest">
                Base Settings
              </Typography>
              <InputField
                label="Root Font Size (px)"
                value={rootFontSize}
                onChange={handleInputChange(setRootFontSize)}
                suffix="px"
              />
            </div>
          </div>



          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
              <Typography variant="h5" className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                Resulting CSS
                {copied && (
                  <span className="text-emerald-500 text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 lowercase font-semibold animate-pulse">
                    Copied!
                  </span>
                )}
              </Typography>

              <div className="flex items-center gap-3">
                <div className="bg-slate-100/80 p-1 rounded-xl flex gap-1 shadow-sm">
                  <Tooltip title="Use rem" description="rem units scale with the root font size (usually 16px). Preferred for accessibility — users who change their browser font size will see your type scale correctly.">
                    <button
                      onClick={() => setOutputUnit('rem')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${outputUnit === 'rem' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Use rem
                    </button>
                  </Tooltip>
                  <Tooltip title="Use px" description="px units are fixed pixels. Use this when you need exact pixel-perfect output or are working in a design system that doesn't use rem.">
                    <button
                      onClick={() => setOutputUnit('px')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${outputUnit === 'px' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Use px
                    </button>
                  </Tooltip>
                </div>

                <div className="bg-slate-100/80 p-1 rounded-xl flex gap-1 shadow-sm">
                  <Tooltip title="Viewport width (vw)" description="1vw = 1% of the browser window width. The font scales with the entire viewport regardless of the element's container. Ideal for full-width layouts.">
                    <button
                      onClick={() => setFluidUnit('vw')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${fluidUnit === 'vw' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      vw
                    </button>
                  </Tooltip>
                  <Tooltip title="Container query width (cqw)" description="1cqw = 1% of the nearest CSS container's width. Use this when your component lives inside a container-type: inline-size element and should scale relative to that, not the viewport.">
                    <button
                      onClick={() => setFluidUnit('cqw')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${fluidUnit === 'cqw' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      cqw
                    </button>
                  </Tooltip>
                </div>

                <div className="bg-slate-100/80 p-1 rounded-xl flex gap-1 shadow-sm">
                  <Tooltip title="Show font-size declaration" description="Outputs the full CSS property: font-size: clamp(...); — ready to paste directly into your CSS rule without any edits.">
                    <button
                      onClick={() => setDisplayFormat('full')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${displayFormat === 'full' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      show font-size
                    </button>
                  </Tooltip>
                  <Tooltip title="Show clamp() value only" description="Outputs just the clamp(...) expression without the property name. Useful when assigning to a CSS custom property, JavaScript variable, or Tailwind arbitrary value like text-[clamp(...)].">
                    <button
                      onClick={() => setDisplayFormat('pure')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${displayFormat === 'pure' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      show code
                    </button>
                  </Tooltip>
                </div>

                <div className="bg-slate-100/80 p-1 rounded-xl flex gap-1 shadow-sm">
                  <Tooltip title="Auto-copy" description="When enabled, the generated clamp() value is automatically written to your clipboard every time any input changes — no need to click copy each time.">
                    <button
                      onClick={() => setAutoCopy(v => !v)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${autoCopy
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-700'
                        }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full transition-colors ${autoCopy ? 'bg-white' : 'bg-slate-400'}`} />
                      Auto-copy
                    </button>
                  </Tooltip>
                </div>

              </div>
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 to-primary-grey/10 rounded-[1.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
              <CodeShowcase
                code={(displayFormat === 'full' ? displayedResults.full : displayedResults.pure) || "/* Fill in values above to generate CSS */"}
                language="css"
                className="relative rounded-2xl border-none shadow-inner py-6"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 pt-2 pb-12">
          <Typography variant="small" className="text-slate-400 font-medium italic underline decoration-slate-200 underline-offset-4">
            Visual Scale Range
          </Typography>
          <div className="flex items-center justify-center gap-8 text-slate-300 w-full max-w-md">
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-black text-slate-700 tracking-tight">{minScreenUnit === 'rem' ? formatNum(minScreen * rootFontSize) : minScreen}px</span>
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">Mobile</span>
            </div>
            <div className="h-[2px] flex-grow bg-slate-100 relative rounded-full">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/40 to-primary-grey/40 rounded-full" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-slate-200 rounded-full shadow-sm" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-black text-slate-700 tracking-tight">{maxScreenUnit === 'rem' ? formatNum(maxScreen * rootFontSize) : maxScreen}px</span>
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">Desktop</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── InputField ─────────────────────────────────────────────────────────────
const InputField = ({
  label,
  value,
  onChange,
  unit,
  onUnitToggle,
  suffix,
  unitTooltip,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: 'px' | 'rem';
  onUnitToggle?: () => void;
  suffix?: string;
  unitTooltip?: { title: string; description: string };
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
      onChange(val === "" ? 0 : Number(val));
    }
  };

  const unitBtn = (unit || suffix) ? (
    <button
      type="button"
      onClick={onUnitToggle}
      disabled={!onUnitToggle}
      className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black px-2 py-1 rounded-md transition-all select-none
        ${onUnitToggle
          ? 'bg-slate-50 text-slate-500 hover:bg-primary/10 hover:text-primary cursor-pointer border border-slate-200 hover:border-primary/30'
          : 'text-slate-400 cursor-default'}`}
    >
      {unit || suffix}
    </button>
  ) : null;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</label>
      <div className="relative group">
        <input
          type="text"
          value={value === 0 ? "" : (typeof value === 'number' && !isNaN(value) ? parseFloat(value.toFixed(4)) : value)}
          onChange={handleChange}
          className="w-full bg-white border border-input rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none shadow-sm pr-16"
          placeholder="0"
        />
        {unitTooltip && onUnitToggle
          ? <Tooltip title={unitTooltip.title} description={unitTooltip.description}>{unitBtn}</Tooltip>
          : unitBtn
        }
      </div>
    </div>
  );
};
