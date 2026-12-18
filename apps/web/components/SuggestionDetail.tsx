"use client";

import type { ReactNode } from "react";
import { ArrowUpRight, Check, ChevronDown, X } from "lucide-react";
import type { FeedbackUpdate, SuggestionRead } from "../../../packages/shared/src";
import { dateLabel, sourceUrl, statusLabel } from "../lib/discovery";
import { analysisBlocks, analysisLabel } from "../lib/readableAnalysis";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { HelpTip } from "./ui/tooltip";

function Block({ title, help, children }: { title: string; help?: string; children: ReactNode }): JSX.Element {
  return <section className="space-y-3 border-t border-line pt-5">
    <div className="relative flex items-center gap-1">
      <h3 className="text-[12.5px] font-semibold tracking-[-0.005em] text-ink">{title}</h3>
      {help && <HelpTip fullWidth label={`Sobre: ${title}`}>{help}</HelpTip>}
    </div>
    {children}
  </section>;
}

/** Inspector content: decision first, then the reasoning and the literal evidence. */
export default function SuggestionDetail({ suggestion, saving, error, onFeedback, onClose }: {
  suggestion: SuggestionRead; saving: boolean; error: string | null;
  onFeedback: (status: FeedbackUpdate["status"]) => void; onClose: () => void;
}): JSX.Element {
  const articleUrl = sourceUrl(suggestion.article.original_url);
  const mode = analysisLabel(suggestion.justification);
  return <section className="flex min-h-full flex-col" aria-labelledby="detail-title">
    <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-surface/95 px-5 py-2.5 backdrop-blur">
      <span className="eyebrow">Conexão em detalhe</span>
      <Button size="icon-sm" variant="ghost" onClick={onClose} aria-label="Fechar detalhes"><X size={15} strokeWidth={1.75} aria-hidden="true" /></Button>
    </div>
    <div className="space-y-5 px-5 pb-8 pt-5">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={suggestion.status === "confirmed" ? "filled" : suggestion.status === "pending" ? "dashed" : "default"}>{statusLabel[suggestion.status]}</Badge>
          <Badge variant={/contingência/.test(mode) ? "warning" : "outline"}>{mode}</Badge>
        </div>
        <h2 id="detail-title" tabIndex={-1} className="break-words text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink focus:outline-none">{suggestion.article.label}</h2>
        {articleUrl && <a href={articleUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-fg-2 underline-offset-4 hover:text-ink hover:underline">Abrir artigo na fonte<ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" /></a>}
      </header>

      <div className="rounded-xl border border-line bg-subtle/70 p-3" aria-busy={saving}>
        <h3 className="text-[12.5px] font-medium text-ink">Esta conexão ajuda seu projeto?</h3>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <Button size="sm" variant={suggestion.status === "confirmed" ? "default" : "secondary"} disabled={saving} aria-pressed={suggestion.status === "confirmed"} onClick={() => onFeedback("confirmed")}><Check size={13} strokeWidth={2} aria-hidden="true" />Relevante</Button>
          <Button size="sm" variant={suggestion.status === "rejected" ? "default" : "secondary"} disabled={saving} aria-pressed={suggestion.status === "rejected"} onClick={() => onFeedback("rejected")}><X size={13} strokeWidth={2} aria-hidden="true" />Não relevante</Button>
        </div>
        <p role="status" className="mt-2 font-mono text-[11px] text-fg-3 tnum">{saving ? "Salvando avaliação…" : `Avaliação: ${statusLabel[suggestion.status]} · ${dateLabel(suggestion.updated_at)}`}</p>
        {error && <p role="alert" className="mt-1.5 text-[12px] leading-relaxed text-danger">{error} Sua avaliação anterior foi mantida. Tente novamente nos botões acima.</p>}
      </div>

      <Block title="Como pode contribuir" help="Uma possibilidade de contribuição, a avaliar no contexto do projeto.">
        <div className="space-y-3">{analysisBlocks(suggestion.justification).map((block, index) => block.kind === "heading"
          ? <h4 key={index} className="pt-1 text-[12.5px] font-semibold text-ink">{block.text}</h4>
          : <p key={index} className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-fg-2">{block.text}</p>)}</div>
        <p className="text-[11.5px] leading-relaxed text-fg-4">A relação não comprova uso, implementação ou autoria.</p>
      </Block>

      <Block title="Evidências dos dois lados" help="Trechos originais, sem tradução; podem estar em inglês. Datas indicam observação da fonte; não são necessariamente a data de publicação ou de um commit.">
        {(["repo", "article"] as const).map(side => {
          const evidences = suggestion.evidences.filter(e => e.side === side);
          return <div key={side} className="space-y-2">
            <p className="eyebrow">{side === "repo" ? "01 · Repositório GitHub" : "02 · Artigo OpenAlex"}</p>
            {!evidences.length && <p className="text-[12.5px] text-fg-3">Evidência indisponível para este lado.</p>}
            {evidences.map((e, index) => <details key={e.id} className="group rounded-lg border border-line bg-surface open:shadow-soft">
              <summary className="flex items-center justify-between gap-2 px-3 py-2 text-[12.5px] font-medium text-ink">
                <span>Consultar trecho original {index + 1} · {side === "repo" ? "GitHub" : "OpenAlex"}</span>
                <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-fg-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t border-line px-3 py-3">
                <blockquote className="whitespace-pre-wrap break-words border-l-2 border-ink pl-3 text-[12.5px] leading-relaxed text-ink">{e.excerpt}</blockquote>
                <dl className="mt-3 space-y-1 font-mono text-[10.5px] text-fg-3">
                  <div className="flex gap-2"><dt className="w-16 shrink-0 text-fg-4">Local</dt><dd className="min-w-0 break-words">{e.locator}</dd></div>
                  <div className="flex gap-2"><dt className="w-16 shrink-0 text-fg-4">Observado</dt><dd className="tnum">{dateLabel(e.captured_at)}</dd></div>
                  <div className="flex gap-2"><dt className="w-16 shrink-0 text-fg-4">Versão</dt><dd className="min-w-0 break-all">{e.capture_version}</dd></div>
                </dl>
                {sourceUrl(e.reference_url) && <a className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium text-fg-2 underline-offset-4 hover:text-ink hover:underline" href={sourceUrl(e.reference_url)} target="_blank" rel="noopener noreferrer">Conferir na fonte<ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" /></a>}
              </div>
            </details>)}
          </div>;
        })}
      </Block>

      <Block title="Temas do artigo" help="Classificações fornecidas pelo OpenAlex nesta análise.">
        {suggestion.topics.length > 0
          ? <ul className="flex flex-wrap gap-1.5" aria-label="Temas OpenAlex">{suggestion.topics.map(t => <li key={t.id}><Badge variant="outline">{t.label}</Badge></li>)}</ul>
          : <p className="text-[12.5px] text-fg-3">Sem temas disponíveis.</p>}
      </Block>
    </div>
  </section>;
}
