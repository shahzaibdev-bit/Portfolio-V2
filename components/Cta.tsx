import { ArrowRight } from "lucide-react";
/** A pill and a droplet that flow into each other on hover. */
export function Cta({ children, icon, className = "", href, onClick, ...rest }: { children: React.ReactNode; icon?: React.ReactNode; className?: string; href?: string; onClick?: (e: React.MouseEvent) => void } & Record<`data-${string}`, string>) {
  const inner = <><span aria-hidden className="cta-goo"><i className="pill-a" /><i className="drop-b" /></span><span className="cta-t">{children}</span><span aria-hidden className="cta-i">{icon ?? <ArrowRight size={18} />}</span></>;
  return href ? <a href={href} onClick={onClick} className={`cta ${className}`} data-snd="water" {...rest}>{inner}</a> : <button type="button" onClick={onClick} className={`cta ${className}`} data-snd="water" {...rest}>{inner}</button>;
}
