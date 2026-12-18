"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import TopBar from "./TopBar";
import { useTheme } from "./ThemeProvider";
import type { ThemePreference } from "../lib/theme";
import { cn } from "@/lib/utils";

const options: ReadonlyArray<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: JSX.Element;
}> = [
  {
    value: "light",
    label: "Claro",
    description: "Superfícies claras e texto escuro. O visual atual.",
    icon: <Sun size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    value: "dark",
    label: "Escuro",
    description: "Superfícies escuras e texto claro, com menos brilho.",
    icon: <Moon size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    value: "system",
    label: "Sistema",
    description: "Acompanha automaticamente a preferência do dispositivo.",
    icon: <Monitor size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
];

export default function SettingsWorkspace(): JSX.Element {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return <>
    <TopBar crumbs={[{ label: "Configurações" }]} />
    <div className="page space-y-6">
      <header className="max-w-2xl">
        <p className="eyebrow">Preferências</p>
        <h1 className="page-title mt-2">Configurações</h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-3">
          Ajuste a aparência do workspace. As mudanças são aplicadas na hora e ficam salvas neste navegador.
        </p>
      </header>

      <section aria-labelledby="appearance-title" className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="appearance-title" className="text-[14px] font-semibold tracking-[-0.01em]">Aparência</h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-fg-3">Escolha entre o tema claro, o escuro ou seguir o sistema.</p>
          </div>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 font-mono text-[11px] text-fg-2 tnum">
            Em uso: {resolvedTheme === "dark" ? "Escuro" : "Claro"}
          </span>
        </div>

        <fieldset className="mt-5">
          <legend className="sr-only">Tema da interface</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {options.map(option => {
              const selected = theme === option.value;
              return <label
                key={option.value}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition-[border-color,background-color,box-shadow] duration-150 focus-within:ring-4 focus-within:ring-ink/5",
                  selected
                    ? "border-ink bg-subtle/60 shadow-soft"
                    : "border-line bg-surface hover:border-line-strong hover:bg-subtle/40",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={option.value}
                  checked={selected}
                  onChange={() => setTheme(option.value)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between gap-2">
                  <span className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border",
                    selected ? "border-ink bg-ink text-on-ink" : "border-line bg-subtle-2 text-fg-2",
                  )}>{option.icon}</span>
                  <span className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full border",
                    selected ? "border-ink bg-ink text-on-ink" : "border-line-strong text-transparent",
                  )}>
                    <Check size={11} strokeWidth={3} aria-hidden="true" />
                  </span>
                </span>
                <span>
                  <span className="block text-[13.5px] font-medium text-ink">{option.label}</span>
                  <span className="mt-0.5 block text-[12px] leading-relaxed text-fg-3">{option.description}</span>
                </span>
              </label>;
            })}
          </div>
        </fieldset>

        <p className="mt-4 text-[11.5px] leading-relaxed text-fg-4">
          A preferência fica salva apenas neste navegador. Em “Sistema”, o tema muda junto com a configuração do seu dispositivo.
        </p>
      </section>
    </div>
  </>;
}
