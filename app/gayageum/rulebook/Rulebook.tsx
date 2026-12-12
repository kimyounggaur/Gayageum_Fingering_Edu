"use client";

import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CHAPTERS, CHAPTER_BY_ID, FIGURE_INDEX, PARTS, figureLabel, type Block, type Chapter } from "./chapters";
import { Figure } from "./Figure";
import { FIGURES } from "./registry";

export type RulebookProps = {
  /** 열 때 보여 줄 장. 없으면 마지막으로 읽던 장(처음이면 시작하기). */
  initialChapter?: string | null;
};

type NavSource = "start" | "toc" | "pager" | "xref" | "figure";
type Go = (chapterId: string, options?: { figure?: string; source?: NavSource }) => void;

/** 이번에 앱을 열어 둔 동안 마지막으로 읽던 장(저장소에는 남기지 않는다). */
let lastChapter = "S";

const INLINE = /(\*\*[^*]+\*\*|\{ch:[0-9A-Z]+\|[^}]+\})/g;
const XREF = /^\{ch:([0-9A-Z]+)\|(.+)\}$/;

function Inline({ text, go }: { text: string; go: Go }) {
  return (
    <>
      {text.split(INLINE).map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
        const link = XREF.exec(part);
        if (link && CHAPTER_BY_ID[link[1]]) {
          return (
            <button key={index} type="button" className="rb-xref" onClick={() => go(link[1], { source: "xref" })}>
              {link[2]}
            </button>
          );
        }
        return part;
      })}
    </>
  );
}

function BlockView({ block, chapter, go }: { block: Block; chapter: Chapter; go: Go }): ReactNode {
  switch (block.t) {
    case "p":
      return (
        <p className="rb-p">
          <Inline text={block.x} go={go} />
        </p>
      );
    case "h":
      return <h4 className="rb-h">{block.x}</h4>;
    case "ul":
    case "ol": {
      const Tag = block.t;
      return (
        <Tag className="rb-list">
          {block.x.map((item) => (
            <li key={item}>
              <Inline text={item} go={go} />
            </li>
          ))}
        </Tag>
      );
    }
    case "note":
      return (
        <div className={`rb-note rb-note-${block.kind}`} role="note">
          <strong className="rb-note-title">{block.title}</strong>
          <Inline text={block.x} go={go} />
        </div>
      );
    case "kv":
      return (
        <dl className="rb-kv">
          {block.rows.map(([term, desc]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>
                <Inline text={desc} go={go} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case "fig": {
      const def = FIGURES[block.id];
      if (!def) return null;
      return <Figure def={def} label={figureLabel(chapter, block.id)} />;
    }
  }
}

const ChapterView = memo(function ChapterView({ chapter, go }: { chapter: Chapter; go: Go }) {
  const index = CHAPTERS.findIndex((item) => item.id === chapter.id);
  const prev = index > 0 ? CHAPTERS[index - 1] : null;
  const next = index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : null;

  return (
    <article className="rb-article" aria-labelledby="rb-chapter-title">
      <header className="rb-chapter-head">
        <p className="rb-chapter-no">{chapter.label}</p>
        <h3 id="rb-chapter-title" tabIndex={-1}>
          {chapter.title}
        </h3>
        <p className="rb-lead">{chapter.lead}</p>
      </header>
      {chapter.blocks.map((block, blockIndex) => (
        <BlockView key={blockIndex} block={block} chapter={chapter} go={go} />
      ))}
      <nav className="rb-pager" aria-label="장 넘기기">
        {prev ? (
          <button type="button" className="rb-pager-prev" onClick={() => go(prev.id, { source: "pager" })}>
            <small>← 이전</small>
            <span>
              {prev.label} · {prev.title}
            </span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" className="rb-pager-next" onClick={() => go(next.id, { source: "pager" })}>
            <small>다음 →</small>
            <span>
              {next.label} · {next.title}
            </span>
          </button>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
});

type TocTab = "chapters" | "figures";

const figureCountOf = (chapter: Chapter) => chapter.blocks.filter((block) => block.t === "fig").length;

const Toc = memo(function Toc({ chapterId, open, tab, setTab, go }: { chapterId: string; open: boolean; tab: TocTab; setTab: (tab: TocTab) => void; go: Go }) {
  return (
    <nav id="rb-toc" className={`rb-toc${open ? " open" : ""}`} aria-label="매뉴얼 차례">
      <div className="rb-tabs" role="group" aria-label="차례 보기 방식">
        <button type="button" aria-pressed={tab === "chapters"} onClick={() => setTab("chapters")}>
          장 차례
        </button>
        <button type="button" aria-pressed={tab === "figures"} onClick={() => setTab("figures")}>
          그림 찾아보기
        </button>
      </div>
      <div className="rb-toc-scroll">
        {tab === "chapters"
          ? PARTS.map((part) => (
              <section key={part.part} aria-label={part.title}>
                <h4 className="rb-part">{part.title}</h4>
                <ol>
                  {CHAPTERS.filter((chapter) => chapter.part === part.part).map((chapter) => (
                    <li key={chapter.id}>
                      <button type="button" className="rb-toc-item" aria-current={chapter.id === chapterId ? "true" : undefined} onClick={() => go(chapter.id, { source: "toc" })}>
                        <span className="rb-toc-no" aria-hidden="true">
                          {chapter.no}
                        </span>
                        <span className="rb-toc-title">
                          <span className="rb-sr">{chapter.label} </span>
                          {chapter.title}
                        </span>
                        <span className="rb-toc-count">그림 {figureCountOf(chapter)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))
          : CHAPTERS.map((chapter) => (
              <section key={chapter.id} aria-label={`${chapter.label} ${chapter.title}`}>
                <h4 className="rb-part">
                  {chapter.label} · {chapter.title}
                </h4>
                <ol>
                  {FIGURE_INDEX.filter((entry) => entry.chapterId === chapter.id).map((entry) => (
                    <li key={entry.id}>
                      <button type="button" className="rb-fig-item" onClick={() => go(entry.chapterId, { figure: entry.id, source: "figure" })}>
                        <span className="rb-fig-item-no">{entry.label.replace("그림 ", "")}</span>
                        <span>
                          <span className="rb-sr">{entry.label} </span>
                          {FIGURES[entry.id]?.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
      </div>
    </nav>
  );
});

const WIDE = "(min-width: 760px)";

/** 온라인 매뉴얼 본문. 도움말 시트 같은 BottomSheet 안쪽에 들어간다(껍데기는 GayageumApp이 즉시 그린다). */
export function Rulebook({ initialChapter }: RulebookProps) {
  const [chapterId, setChapterId] = useState(() => (initialChapter && CHAPTER_BY_ID[initialChapter] ? initialChapter : CHAPTER_BY_ID[lastChapter] ? lastChapter : "S"));
  const [tocOpen, setTocOpen] = useState(false);
  const [tab, setTab] = useState<TocTab>("chapters");
  const [nav, setNav] = useState(0);
  const [announce, setAnnounce] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const tocButtonRef = useRef<HTMLButtonElement>(null);
  const pending = useRef<{ figure: string | null; source: NavSource }>({ figure: null, source: "start" });

  const chapter = CHAPTER_BY_ID[chapterId];

  const go = useCallback<Go>((id, options) => {
    if (!CHAPTER_BY_ID[id]) return;
    lastChapter = id;
    pending.current = { figure: options?.figure ?? null, source: options?.source ?? "toc" };
    setChapterId(id);
    setTocOpen(false);
    setNav((value) => value + 1);
  }, []);

  /* 장이 바뀌면 맨 위(또는 고른 그림)로 가고, 읽는 사람이 위치를 알 수 있게 제목에 포커스를 둔다. */
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || nav === 0) return;
    const { figure, source } = pending.current;
    pending.current = { figure: null, source: "start" };
    const wide = window.matchMedia(WIDE).matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = figure ? document.getElementById(`rb-fig-${figure}`) : null;
    if (target) {
      const top = target.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 10;
      box.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      target.classList.add("rb-flash");
      const timer = window.setTimeout(() => target.classList.remove("rb-flash"), 1800);
      setAnnounce(`${FIGURES[figure ?? ""]?.title ?? ""}`);
      return () => window.clearTimeout(timer);
    }
    box.scrollTo({ top: 0 });
    setAnnounce(`${chapter.label} ${chapter.title}`);
    if (!(source === "toc" && wide)) box.querySelector<HTMLElement>("#rb-chapter-title")?.focus({ preventScroll: true });
  }, [nav, chapter]);

  /* 넓은 화면으로 바뀌면 서랍(차례)을 닫는다. */
  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const onChange = () => {
      if (query.matches) setTocOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  /* 서랍이 열리면 현재 장으로(그림 찾아보기 탭이면 첫 탭 단추로) 포커스를 옮긴다. */
  useEffect(() => {
    if (!tocOpen) return;
    const timer = window.setTimeout(() => {
      const toc = document.getElementById("rb-toc");
      (toc?.querySelector<HTMLElement>("[aria-current='true']") ?? toc?.querySelector<HTMLElement>(".rb-tabs button"))?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [tocOpen]);

  /* 차례가 길어서 현재 장이 가려질 수 있으니, 장이 바뀌면 차례 목록 안에서만 현재 장이 보이게 스크롤한다. */
  useEffect(() => {
    const list = document.querySelector<HTMLElement>("#rb-toc .rb-toc-scroll");
    const current = list?.querySelector<HTMLElement>("[aria-current='true']");
    if (!list || !current) return;
    const item = current.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    if (item.height === 0) return;
    if (item.top < view.top || item.bottom > view.bottom) list.scrollTop += item.top - view.top - (view.height - item.height) / 2;
  }, [chapterId, tab, tocOpen]);

  const closeToc = () => {
    setTocOpen(false);
    tocButtonRef.current?.focus();
  };

  return (
    <div
      className="rb-root"
      onKeyDown={(event) => {
        // 서랍이 열려 있을 때의 Esc는 서랍만 닫는다(시트 전체를 닫지 않도록 window까지 올리지 않는다).
        if (event.key === "Escape" && tocOpen) {
          event.stopPropagation();
          closeToc();
        }
      }}
    >
      <div className="rb-bar">
        <button ref={tocButtonRef} type="button" className="rb-toc-btn" aria-expanded={tocOpen} aria-controls="rb-toc" onClick={() => (tocOpen ? closeToc() : setTocOpen(true))}>
          <svg className="rb-toc-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <path d={tocOpen ? "M3.5 3.5l9 9M12.5 3.5l-9 9" : "M2 4h12M2 8h12M2 12h12"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          차례
        </button>
        <p className="rb-where">
          <b>{chapter.label}</b> {chapter.title}
        </p>
      </div>
      <div className="rb-main">
        <Toc chapterId={chapterId} open={tocOpen} tab={tab} setTab={setTab} go={go} />
        <div ref={scrollRef} className="rb-scroll" tabIndex={0} role="region" aria-label="매뉴얼 본문" inert={tocOpen}>
          <ChapterView key={chapter.id} chapter={chapter} go={go} />
        </div>
      </div>
      <p className="rb-sr" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
