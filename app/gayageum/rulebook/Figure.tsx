import { FIG_W, type FigureDef } from "./kit";

/** 온라인 매뉴얼 삽화 한 장: 번호 붙은 그림 + 캡션. 그림은 role="img"로 읽히고, 대체 글(alt)이 설명을 맡는다. */
export function Figure({ def, label }: { def: FigureDef; label: string }) {
  const titleId = `rbt-${def.id}`;
  const descId = `rbd-${def.id}`;
  return (
    <figure className="rb-fig" id={`rb-fig-${def.id}`}>
      <svg className="rb-fig-svg" viewBox={`0 0 ${FIG_W} ${def.h}`} role="img" aria-labelledby={`${titleId} ${descId}`} focusable="false">
        <title id={titleId}>{`${label} ${def.title}`}</title>
        <desc id={descId}>{def.alt}</desc>
        <rect width={FIG_W} height={def.h} fill="#FFFAF0" />
        {def.draw(def.id)}
      </svg>
      <figcaption>
        <b>{label}</b> <strong>{def.title}</strong>
        <span>{def.caption}</span>
      </figcaption>
    </figure>
  );
}
