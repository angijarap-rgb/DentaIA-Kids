"use client";

import { useId, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import Link from "next/link";
import "./components.css";

type Variant = "primary" | "secondary" | "ghost" | "coral";
type Tone = "info" | "success" | "warning" | "error";

export function Button({ variant = "primary", loading = false, children, className = "", disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return <button className={`kids-button kids-button--${variant} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{loading && <span className="kids-spinner" aria-hidden="true" />}{children}</button>;
}
export function IconButton({ label, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <Button {...props} className={`kids-icon-button ${props.className || ""}`} aria-label={label}>{children}</Button>;
}
type FieldProps = { label: string; hint?: string; error?: string };
function Field({ label, hint, error, id, children }: FieldProps & { id: string; children: ReactNode }) {
  return <div className="kids-field"><label htmlFor={id}>{label}</label>{children}{hint && <small id={`${id}-hint`}>{hint}</small>}{error && <small className="kids-error" id={`${id}-error`} role="alert">{error}</small>}</div>;
}
function description(id: string, hint?: string, error?: string) { return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined; }
export function Input({ label, hint, error, id, ...props }: InputHTMLAttributes<HTMLInputElement> & FieldProps) {
  const fallback = useId(); const fieldId = id || fallback;
  return <Field label={label} hint={hint} error={error} id={fieldId}><input {...props} id={fieldId} className="kids-control" aria-invalid={!!error} aria-describedby={description(fieldId, hint, error)} /></Field>;
}
export function Textarea({ label, hint, error, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps) {
  const fallback = useId(); const fieldId = id || fallback;
  return <Field label={label} hint={hint} error={error} id={fieldId}><textarea {...props} id={fieldId} className="kids-control" aria-invalid={!!error} aria-describedby={description(fieldId, hint, error)} /></Field>;
}
export function Select({ label, hint, error, id, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & FieldProps) {
  const fallback = useId(); const fieldId = id || fallback;
  return <Field label={label} hint={hint} error={error} id={fieldId}><select {...props} id={fieldId} className="kids-control" aria-invalid={!!error} aria-describedby={description(fieldId, hint, error)}>{children}</select></Field>;
}
export function Checkbox({ label, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string }) { return <label className="kids-choice"><input type="checkbox" {...props} /><span>{label}</span></label>; }
export function Radio({ label, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string }) { return <label className="kids-choice"><input type="radio" {...props} /><span>{label}</span></label>; }
export function Switch({ label, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string }) { return <label className="kids-choice kids-switch"><input type="checkbox" role="switch" {...props} /><span className="kids-switch-track" aria-hidden="true" /><span>{label}</span></label>; }
export function Card({ children, className = "", ...props }: HTMLAttributes<HTMLElement>) { return <section className={`kids-card ${className}`} {...props}>{children}</section>; }
export function Badge({ tone = "info", children }: { tone?: Tone; children: ReactNode }) { return <span className={`kids-badge kids-badge--${tone}`}>{children}</span>; }
export function Alert({ tone = "info", title, children }: { tone?: Tone; title: string; children: ReactNode }) { return <div className={`kids-alert kids-alert--${tone}`} role={tone === "error" ? "alert" : "status"}><strong>{title}</strong><div>{children}</div></div>; }
export function Dialog({ trigger, title, children }: { trigger: ReactNode; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null); const titleId = useId();
  return <><Button variant="secondary" onClick={() => ref.current?.showModal()}>{trigger}</Button><dialog className="kids-dialog" ref={ref} aria-labelledby={titleId} onClick={e => { if (e.target === ref.current) ref.current?.close(); }}><h2 id={titleId}>{title}</h2>{children}<div className="kids-dialog-actions"><Button variant="secondary" onClick={() => ref.current?.close()}>Cerrar</Button></div></dialog></>;
}
export function Tabs({ items }: { items: { label: string; content: ReactNode }[] }) {
  const [selected, setSelected] = useState(0); const base = useId();
  return <div><div role="tablist" className="kids-tabs" aria-label="Secciones">{items.map((item, i) => <button key={item.label} type="button" role="tab" id={`${base}-tab-${i}`} aria-controls={`${base}-panel-${i}`} aria-selected={selected === i} tabIndex={selected === i ? 0 : -1} onClick={() => setSelected(i)} onKeyDown={e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const next = (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length; setSelected(next); (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus(); } }}>{item.label}</button>)}</div><div role="tabpanel" id={`${base}-panel-${selected}`} aria-labelledby={`${base}-tab-${selected}`} className="kids-tab-panel">{items[selected]?.content}</div></div>;
}
export function Tooltip({ text, children }: { text: string; children: ReactNode }) { const id = useId(); return <span className="kids-tooltip"><span tabIndex={0} aria-describedby={id}>{children}</span><span role="tooltip" id={id}>{text}</span></span>; }
export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) { const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join(""); return <span className={`kids-avatar kids-avatar--${size}`} role="img" aria-label={name}>{initials}</span>; }
export function Progress({ value, max = 100, label }: { value: number; max?: number; label: string }) { const safe = Math.max(0, Math.min(value, max)); return <div className="kids-progress"><div className="kids-progress-caption"><span>{label}</span><span>{Math.round(safe / max * 100)}%</span></div><progress value={safe} max={max} aria-label={label} /></div>; }
export function Skeleton({ width = "100%" }: { width?: string }) { return <span className="kids-skeleton" style={{ width }} aria-hidden="true" />; }
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <Card className="kids-empty"><span className="kids-empty-mark" aria-hidden="true">✦</span><h3>{title}</h3><p>{description}</p>{action}</Card>; }
export function Navigation({ links, label = "Navegación" }: { links: { href: string; label: string }[]; label?: string }) { return <nav aria-label={label} className="kids-nav">{links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>; }
