import { mark, markWidth } from "./keyboard/draw";
/** The SA monogram. */
export const Logo = ({ className = "h-7" }: { className?: string }) => <svg viewBox={`0 0 ${markWidth} 28`} className={className} fill="currentColor" aria-hidden><path d={mark} /></svg>;
