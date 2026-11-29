import type { ReactNode } from "react";
import type { Tab } from "../types";

const itens: { id: Tab; label: string; icon: ReactNode }[] = [
  {
    id: "inicio",
    label: "Início",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9.5 21v-6h5v6" />
      </svg>
    ),
  },
  {
    id: "treinos",
    label: "Treinos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6M8 7v10M16 7v10M20 9v6" />
        <path d="M8 12h8" />
      </svg>
    ),
  },
  {
    id: "instrutor",
    label: "Instrutor",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v18M5 8l7-4 7 4" />
        <path d="M6 12h12M8 16h8" />
      </svg>
    ),
  },
  {
    id: "financeiro",
    label: "Financeiro",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="6" width="18" height="13" rx="2" />
        <path d="M3 10h18M7 15h4" />
      </svg>
    ),
  },
  {
    id: "perfil",
    label: "Perfil",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </svg>
    ),
  },
];

export default function BottomNav({
  active,
  onChange,
  ehInstrutor,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
  ehInstrutor: boolean;
}) {
  const visiveis = itens.filter((item) => item.id !== "instrutor" || ehInstrutor);

  return (
    <nav
      className="bottom-nav"
      aria-label="Navegação principal"
      style={{ gridTemplateColumns: `repeat(${visiveis.length}, 1fr)` }}
    >
      {visiveis.map((item) => (
        <button
          key={item.id}
          className={active === item.id ? "nav-item ativo" : "nav-item"}
          onClick={() => onChange(item.id)}
          aria-current={active === item.id ? "page" : undefined}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
