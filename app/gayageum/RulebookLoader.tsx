"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { RulebookProps } from "./rulebook/Rulebook";

/**
 * 온라인 매뉴얼(코드 이름: rulebook)은 삽화 수십 장과 본문을 포함해 작지 않다. 앱을 여는 데 필요 없으므로
 * 메인 번들에 넣지 않고 별도 청크로 나눈다. 이 파일만 메인 번들에 들어가며, 매뉴얼 본문은 열 때(또는 한가할 때) 불러온다.
 * 시트 껍데기(제목·닫기 단추)는 GayageumApp이 즉시 그리므로 불러오는 동안에도 닫을 수 있다.
 */
let loading: Promise<ComponentType<RulebookProps>> | null = null;

export function loadRulebook(): Promise<ComponentType<RulebookProps>> {
  if (!loading) {
    loading = import("./rulebook/Rulebook").then((module) => module.Rulebook);
    // 오프라인 등으로 실패하면 다음에 다시 시도할 수 있게 비운다.
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

/** 한가한 때 미리 받아 둔다(실패해도 조용히 넘어간다). */
export function prefetchRulebook() {
  loadRulebook().catch(() => undefined);
}

type State = { status: "loading" } | { status: "ready"; Body: ComponentType<RulebookProps> } | { status: "error" };

export function RulebookBody({ initialChapter }: RulebookProps) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let alive = true;
    loadRulebook().then(
      (Body) => alive && setState({ status: "ready", Body }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, [attempt]);

  if (state.status === "ready") return <state.Body initialChapter={initialChapter} />;

  return (
    <div className="rb-loading" role="status">
      {state.status === "loading" ? (
        <p>온라인 매뉴얼을 불러오는 중…</p>
      ) : (
        <>
          <p>온라인 매뉴얼을 불러오지 못했어요. 인터넷에 연결된 상태에서 한 번 더 열어 보세요.</p>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((value) => value + 1);
            }}
          >
            다시 시도하기
          </button>
        </>
      )}
    </div>
  );
}
