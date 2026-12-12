type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24" } as const;
export const BrowseIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>);
export const SearchIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const SavedIcon = ({ className, filled }: P & { filled?: boolean }) => (<svg {...base} fill={filled ? "currentColor" : "none"} className={className} aria-hidden><path d="M6 3h12v18l-6-4-6 4z" /></svg>);
export const NotebookIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z" /><path d="M9 8h6M9 12h6" /></svg>);
export const BackIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="m15 18-6-6 6-6" /></svg>);
export const ChevronIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="m9 18 6-6-6-6" /></svg>);
export const MoonIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>);
export const SunIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
// Icons from the Figma file (Lucide set), drawn at 24x24 and sized by className.
export const EditIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>);
export const PlayIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M8 5v14l11-7z" /></svg>);
export const AlertIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>);
export const LinkIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>);
export const PlusIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M12 5v14M5 12h14" /></svg>);
export const ClockIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const CloseIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const CardsIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><rect x="3" y="6" width="14" height="15" rx="2" /><path d="M7 3h12a2 2 0 0 1 2 2v12" /></svg>);
export const AtIcon = ({ className }: P) => (<svg {...base} className={className} aria-hidden><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></svg>);
/** The mark inside the logo badge. */
export const LogoGlyph = ({ className }: P) => (<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d="M4.33 5.42h11.92a5.42 5.42 0 0 1 0 10.83H4.33z" /><path d="M4.33 16.25h14.09" /></svg>);
