"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Share2, X } from "lucide-react";
import { icons } from "@/lib/icons";
import { drawCard, siteHost, type Card } from "@/lib/share";
import { key as keySound, ui } from "@/lib/sound";
import { bubbles } from "../Fx";

const linkedin = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z";
const Glyph = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor" aria-hidden><path d={d} /></svg>;
const Insta = () => <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5.2" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>;

/** Shows the high-score picture and the ways to send it. Phones hand the picture straight to WhatsApp, Instagram or LinkedIn. Websites can't attach a picture there from a computer, so it's copied or saved first. */
export function Share({ card, phone, onClose }: { card: Omit<Card, "name">; phone: boolean; onClose: () => void }) {
  const [name, setName] = useState(""), [img, setImg] = useState<{ url: string; file: File } | null>(null), [note, setNote] = useState(""), panel = useRef<HTMLDivElement>(null), { wpm, acc, secs, set } = card;
  useEffect(() => {
    let live = true, url = "";
    const t = setTimeout(() => { drawCard({ wpm, acc, secs, set, name: name.trim() }).then((b) => { if (!live) return; url = URL.createObjectURL(b); setImg({ url, file: new File([b], `typing-high-score-${wpm}-wpm.png`, { type: "image/png" }) }); }, () => live && setNote("The image couldn't be made. Close this and try again.")); }, name ? 220 : 0);
    return () => { live = false; clearTimeout(t); if (url) setTimeout(() => URL.revokeObjectURL(url), 1500); };
  }, [wpm, acc, secs, set, name]);
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null; panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key !== "Tab") return; const all = [...panel.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input")], a = all[0], z = all[all.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === a || at === panel.current)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener("keydown", key); return () => { window.removeEventListener("keydown", key); from?.focus?.({ preventScroll: true }); };
  }, [onClose]);

  const words = `I just typed ${wpm} words per minute with ${acc}% accuracy on this 3D keyboard. Can you beat it?${siteHost() ? ` ${location.origin}/play` : ""}`;
  const native = phone && !!img && !!navigator.canShare?.({ files: [img.file] });
  const yes = (e: React.MouseEvent, say: string) => { setNote(say); ui.win(false); if (e.clientX) bubbles(e.clientX, e.clientY, 9); };
  const save = () => { const a = document.createElement("a"); a.href = img!.url; a.download = img!.file.name; a.click(); };
  const copy = async () => { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": img!.file })]); return true; } catch { return false; } };
  const send = async (e: React.MouseEvent) => { ui.pop(); try { await navigator.share({ files: [img!.file], text: words }); yes(e, "Shared."); } catch (x) { if ((x as Error).name !== "AbortError") { save(); setNote("Sharing didn't open, so the image was saved instead."); } } };
  /** Copy or save first, while this page still has focus, then open the app's site. */
  const open = async (e: React.MouseEvent, app: "WhatsApp" | "LinkedIn" | "Instagram") => {
    const url = { WhatsApp: `https://wa.me/?text=${encodeURIComponent(words)}`, LinkedIn: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(words)}`, Instagram: "https://www.instagram.com/" }[app];
    keySound("Enter"); const copied = app !== "Instagram" && (await copy()); if (!copied) save(); yes(e, copied ? `Image copied. Paste it into ${app} with Ctrl V.` : `Image saved to your downloads. Add it to your ${app} post.`); window.open(url, "_blank", "noopener");
  };
  const off = !img, wide = "key3d w-full";
  return (
    <div className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-[color-mix(in_oklab,var(--bg)_72%,transparent)] p-4 backdrop-blur-md animate-[page_.25s_ease-out]" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="share-title" className="relative grid w-full max-w-[380px] gap-4 rounded-[28px] bg-bg p-4 shadow-[0_0_0_1px_var(--line),0_40px_90px_-30px_#000a] outline-none animate-[rise_.5s_cubic-bezier(.2,1,.3,1)] md:max-w-[780px] md:grid-cols-[minmax(0,360px)_1fr] md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-0 md:p-6">
        <h2 id="share-title" className="flex min-h-10 items-center pr-14 font-serif text-[1.8rem] leading-[1.05] tracking-tight md:col-start-2 md:pt-2 md:text-[2.5rem]">Share your high score</h2>
        <div className="mx-auto aspect-[4/5] w-full max-w-[min(100%,33svh)] md:col-start-1 md:row-span-2 md:row-start-1 overflow-hidden rounded-[18px] bg-chip md:max-w-none">
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser, nothing to optimise */}
          {img && <img src={img.url} alt={`High score card: ${wpm} words per minute`} className="size-full object-cover animate-[page_.3s]" />}</div>
        <div className="flex flex-col md:py-2">
          <label className="block text-sm md:mt-4 text-muted">Your name on the image (optional)<input value={name} maxLength={18} onChange={(e) => setName(e.target.value)} autoComplete="given-name" className="mt-1.5 h-12 w-full rounded-xl bg-chip px-4 text-base text-fg shadow-[inset_0_0_0_1px_var(--line)]" /></label>
          <div className="mt-5 grid grid-cols-2 gap-x-2.5 gap-y-3.5">
            {native ? <button data-snd="none" onClick={send} className={`${wide} hot col-span-2 !h-14 !text-base`}><Share2 size={18} /> Share the image</button> : <>
              <button data-snd="none" disabled={off} onClick={(e) => open(e, "WhatsApp")} className={`${wide} hot`}><Glyph d={icons.whatsapp.path} /> WhatsApp</button>
              <button data-snd="none" disabled={off} onClick={(e) => open(e, "LinkedIn")} className={wide}><Glyph d={linkedin} /> LinkedIn</button>
              <button data-snd="none" disabled={off} onClick={(e) => open(e, "Instagram")} className={`${wide} col-span-2`}><Insta /> Instagram</button></>}
            <button data-snd="none" disabled={off} onClick={(e) => { keySound("KeyS"); save(); yes(e, "Image saved to your downloads."); }} className={wide}><Download size={16} /> Save</button>
            <button data-snd="none" disabled={off} onClick={async (e) => { keySound("KeyC"); if (await copy()) yes(e, "Image copied."); else setNote("This browser can't copy images. Use Save instead."); }} className={wide}>{note === "Image copied." ? <Check size={16} /> : <Copy size={15} />} Copy</button>
          </div>
          <p role="status" className="mt-4 min-h-10 text-sm text-muted">{note || (native ? "Pick WhatsApp, Instagram, LinkedIn or any other app." : "")}</p>
        </div>
        <button data-snd="none" onClick={() => { ui.shut(); onClose(); }} aria-label="Close" className="key3d !absolute right-4 top-4 !h-10 !min-w-10 !px-0 md:right-5 md:top-5"><X size={16} /></button>
      </div>
    </div>
  );
}
