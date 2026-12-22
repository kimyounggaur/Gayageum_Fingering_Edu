import type { FigureDef } from "./kit";
import { figsA } from "./figs-a";
import { figsB } from "./figs-b";
import { figsC } from "./figs-c";
import { figsD } from "./figs-d";
import { figsE } from "./figs-e";
import { figsF } from "./figs-f";
import { figsG } from "./figs-g";
import { figsH } from "./figs-h";
import { figsI } from "./figs-i";
import { figsJ } from "./figs-j";

/** 모든 삽화(등록 순서는 상관없다. 번호는 chapters.ts의 등장 순서로 매겨진다). */
export const ALL_FIGURES: readonly FigureDef[] = [...figsA, ...figsB, ...figsC, ...figsD, ...figsE, ...figsF, ...figsG, ...figsH, ...figsI, ...figsJ];

export const FIGURES: Readonly<Record<string, FigureDef>> = Object.fromEntries(ALL_FIGURES.map((figure) => [figure.id, figure]));
