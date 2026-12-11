"use client";

import { forwardRef, type SVGProps } from "react";

import { STRING_DATA, X0, XC, X1, X_HYP } from "../data";

export type InstrumentStageProps = Omit<
  SVGProps<SVGSVGElement>,
  "aria-hidden" | "id" | "viewBox"
>;

const InstrumentStage = forwardRef<SVGSVGElement, InstrumentStageProps>(
  function InstrumentStage(props, ref) {
    return (
      <svg
        {...props}
        ref={ref}
        id="stage"
        viewBox="36 96 978 349"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
        fontFamily="'Noto Sans KR','Noto Sans CJK KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif"
      >
        <defs>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E5CB9E" />
            <stop offset="1" stopColor="#D9BB86" />
          </linearGradient>
          <linearGradient id="headw" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#C49A5F" />
            <stop offset="1" stopColor="#B7854A" />
          </linearGradient>
          <radialGradient id="skinGrad" cx="0.5" cy="0.32" r="0.85">
            <stop offset="0" stopColor="#F6D2AE" />
            <stop offset="1" stopColor="#DBA97F" />
          </radialGradient>
          <radialGradient id="shadowRG" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#3F2B15" stopOpacity="0.17" />
            <stop offset="1" stopColor="#3F2B15" stopOpacity="0" />
          </radialGradient>
          <path
            id="ahnjok"
            d="M -10.5 13.5 C -7 3 -3.5 -2.5 0 -4.5 C 3.5 -2.5 7 3 10.5 13.5 Z"
            fill="#8C4A32"
            stroke="#5E2F1D"
            strokeWidth="0.9"
          />
        </defs>

        <g id="world">
          <g id="body">
            <rect
              x="148"
              y="100"
              width="860"
              height="260"
              rx="15"
              fill="url(#wood)"
              stroke="#B08954"
              strokeWidth="1.6"
            />
            <path
              d="M 166 134 C 360 127, 560 141, 740 130.5 S 940 141, 992 134"
              fill="none"
              stroke="#B08954"
              strokeWidth="1"
              opacity="0.16"
            />
            <path
              d="M 166 218 C 360 209, 560 227, 740 213.5 S 940 227, 992 218"
              fill="none"
              stroke="#B08954"
              strokeWidth="1"
              opacity="0.16"
            />
            <path
              d="M 166 296 C 360 290, 560 302, 740 293 S 940 302, 992 296"
              fill="none"
              stroke="#B08954"
              strokeWidth="1"
              opacity="0.16"
            />
            <path
              d="M 166 330 C 360 322, 560 338, 740 326 S 940 338, 992 330"
              fill="none"
              stroke="#B08954"
              strokeWidth="1"
              opacity="0.16"
            />

            <path
              id="bongmi"
              d="M 184 100 H 164 Q 148 100 148 116 V 344 Q 148 360 164 360 H 184 Z"
              fill="#8A6335"
              opacity="0.92"
            />
            <line
              x1="184"
              y1="106"
              x2="184"
              y2="354"
              stroke="#5E2F1D"
              strokeWidth="1.2"
              opacity="0.5"
            />
            <path
              id="jwadan"
              d="M 946 100 H 992 Q 1008 100 1008 116 V 344 Q 1008 360 992 360 H 946 Z"
              fill="url(#headw)"
            />
            <rect
              id="hyeonchim"
              x="936"
              y="104"
              width="9"
              height="252"
              rx="4.5"
              fill="#8A6335"
              stroke="#5E2F1D"
              strokeWidth="0.9"
            />
            <text
              transform="rotate(90 988 230)"
              x="988"
              y="230"
              fontSize="15"
              fill="#5E4526"
              fontFamily="'Noto Serif KR','Noto Serif CJK KR','Nanum Myeongjo',serif"
              textAnchor="middle"
              fontWeight="700"
              letterSpacing="0.35em"
            >
              좌 단
            </text>

            <g id="hand-zones">
              <path
                d="M 252 375 V 380 H 636 V 375"
                fill="none"
                stroke="#2F6B5E"
                strokeWidth="1.6"
              />
              <text
                x="444"
                y="394"
                fontSize="11"
                fill="#2F6B5E"
                textAnchor="middle"
                fontWeight="700"
              >
                왼손 자리 · 안족 왼쪽에서 줄을 눌러 시김새 표현
              </text>
              <path
                d="M 846 375 V 380 H 932 V 375"
                fill="none"
                stroke="#9E3B2C"
                strokeWidth="1.6"
              />
              <text
                x="889"
                y="394"
                fontSize="11"
                fill="#9E3B2C"
                textAnchor="middle"
                fontWeight="700"
              >
                오른손 자리 · 모지·식지·장지로 뜯기·튕기기
              </text>
            </g>
          </g>

          <g id="strings">
            {STRING_DATA.map((string) => (
              <g
                key={string.n}
                id={`str-${string.n}`}
                className="string-group"
                data-n={string.n}
                data-note={string.sol}
                data-freq={string.freq}
              >
                <path
                  className="budeul"
                  d={`M 184 ${string.y + 4} Q 191 ${string.y + 7} ${X0} ${string.y}`}
                  fill="none"
                  stroke="#7A5B36"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle
                  className="knot"
                  cx={X0}
                  cy={string.y}
                  r="2.6"
                  fill="#6E5335"
                />
                <use
                  className="ahnjok"
                  href="#ahnjok"
                  x={string.ax}
                  y={string.y}
                />
                <path
                  className="ahnjok-arch"
                  d={`M ${string.ax - 4.6} ${string.y + 13.5} C ${string.ax - 2.6} ${string.y + 7} ${string.ax + 2.6} ${string.y + 7} ${string.ax + 4.6} ${string.y + 13.5} Z`}
                  fill="#D9BB86"
                />
                <path
                  id={`string-${string.n}`}
                  className="string"
                  d={`M ${X0} ${string.y} Q ${XC} ${string.y} ${X_HYP} ${string.y}`}
                  fill="none"
                  stroke="#453521"
                  strokeWidth={string.w}
                  strokeLinecap="round"
                />
                <line
                  className="string-stub"
                  x1={X_HYP}
                  y1={string.y}
                  x2={X1}
                  y2={string.y}
                  stroke="#453521"
                  strokeWidth={string.w}
                  strokeLinecap="round"
                />
                <circle
                  className="pin"
                  cx="962"
                  cy={string.y}
                  r="2.1"
                  fill="#7A5B36"
                />
              </g>
            ))}
          </g>

          <g
            id="hand-left"
            transform="translate(0 0)"
            pointerEvents="none"
          >
            <ellipse
              cx="454"
              cy="350"
              rx="44"
              ry="8.5"
              fill="url(#shadowRG)"
            />
            <line
              x1="452"
              y1="342"
              x2="450"
              y2="364"
              stroke="#96603C"
              strokeWidth="42.2"
              strokeLinecap="round"
            />
            <line
              x1="452"
              y1="342"
              x2="450"
              y2="364"
              stroke="#F0C49D"
              strokeWidth="40"
              strokeLinecap="round"
            />
            <path
              d="M 425 305 C 419 314 416 324 416 333 C 416 344 422 352 432 356 C 444 361 470 361 481 356 C 491 351 495 342 494 331 C 493 319 490 309 485 303 C 478 296 464 294 450 295 C 438 296 430 299 425 305 Z"
              fill="url(#skinGrad)"
              stroke="#96603C"
              strokeWidth="1.1"
            />
            <path
              d="M 486 306 C 491 318 492 334 484 350"
              fill="none"
              stroke="#DBA97F"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.55"
            />

            <g
              id="lf-moji"
              transform="translate(0 0) rotate(0 483 322)"
            >
              <path
                d="M 483 322 Q 490 310 492 299"
                fill="none"
                stroke="#96603C"
                strokeWidth="15.2"
                strokeLinecap="round"
              />
              <path
                d="M 483 322 Q 490 310 492 299"
                fill="none"
                stroke="#F0C49D"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <ellipse
                cx="492"
                cy="301.5"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="lf-sikji"
              transform="translate(0 0) rotate(0 430 306)"
            >
              <line
                x1="430"
                y1="306"
                x2="431"
                y2="257.5"
                stroke="#96603C"
                strokeWidth="14.7"
                strokeLinecap="round"
              />
              <line
                x1="430"
                y1="306"
                x2="431"
                y2="257.5"
                stroke="#F0C49D"
                strokeWidth="12.5"
                strokeLinecap="round"
              />
              <path
                d="M 426.2 286.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 426.5 273 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="431"
                cy="260.7"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="lf-jangji"
              transform="translate(0 0) rotate(0 446 304)"
            >
              <line
                x1="446"
                y1="304"
                x2="446"
                y2="255.5"
                stroke="#96603C"
                strokeWidth="15.2"
                strokeLinecap="round"
              />
              <line
                x1="446"
                y1="304"
                x2="446"
                y2="255.5"
                stroke="#F0C49D"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 441.8 284.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 441.8 271 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="446"
                cy="258.7"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="lf-mumyeong"
              transform="translate(0 0) rotate(0 461 306)"
            >
              <line
                x1="461"
                y1="306"
                x2="460"
                y2="257.5"
                stroke="#96603C"
                strokeWidth="14.2"
                strokeLinecap="round"
              />
              <line
                x1="461"
                y1="306"
                x2="460"
                y2="257.5"
                stroke="#F0C49D"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 456.4 286.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 456.1 273 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="460"
                cy="260.7"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="lf-soji"
              transform="translate(0 0) rotate(0 474 312)"
            >
              <line
                x1="474"
                y1="312"
                x2="472"
                y2="266"
                stroke="#96603C"
                strokeWidth="12.7"
                strokeLinecap="round"
              />
              <line
                x1="474"
                y1="312"
                x2="472"
                y2="266"
                stroke="#F0C49D"
                strokeWidth="10.5"
                strokeLinecap="round"
              />
              <path
                d="M 469 293.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 468.4 280.7 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="472"
                cy="269.2"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>
          </g>

          <g
            id="hand-right"
            transform="translate(0 0)"
            pointerEvents="none"
          >
            <ellipse
              cx="887"
              cy="349"
              rx="55"
              ry="9"
              fill="url(#shadowRG)"
            />
            <line
              x1="889"
              y1="344"
              x2="889"
              y2="364"
              stroke="#96603C"
              strokeWidth="46.2"
              strokeLinecap="round"
            />
            <line
              x1="889"
              y1="344"
              x2="889"
              y2="364"
              stroke="#F0C49D"
              strokeWidth="44"
              strokeLinecap="round"
            />
            <path
              d="M 859 297 C 852 306 848 316 847 326 C 846 337 851 347 860 352 C 872 358 902 358 914 353 C 924 349 928 339 927 327 C 926 314 923 303 918 297 C 912 291 900 289 887 289 C 874 289 865 291 859 297 Z"
              fill="url(#skinGrad)"
              stroke="#96603C"
              strokeWidth="1.1"
            />
            <path
              d="M 918 300 C 923 312 924 330 916 346"
              fill="none"
              stroke="#DBA97F"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.55"
            />

            <g
              id="rf-moji"
              transform="translate(0 0) rotate(0 858 326)"
            >
              <path
                d="M 858 326 Q 848 305 846 281"
                fill="none"
                stroke="#96603C"
                strokeWidth="16.2"
                strokeLinecap="round"
              />
              <path
                d="M 858 326 Q 848 305 846 281"
                fill="none"
                stroke="#F0C49D"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <ellipse
                cx="846.5"
                cy="284.5"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="rf-sikji"
              transform="translate(0 0) rotate(0 868 294)"
            >
              <line
                x1="868"
                y1="294"
                x2="869"
                y2="243"
                stroke="#96603C"
                strokeWidth="15.2"
                strokeLinecap="round"
              />
              <line
                x1="868"
                y1="294"
                x2="869"
                y2="243"
                stroke="#F0C49D"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 864.2 273.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 864.5 259.3 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="869"
                cy="246.2"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="rf-jangji"
              transform="translate(0 0) rotate(0 886 292)"
            >
              <line
                x1="886"
                y1="292"
                x2="887"
                y2="236"
                stroke="#96603C"
                strokeWidth="15.7"
                strokeLinecap="round"
              />
              <line
                x1="886"
                y1="292"
                x2="887"
                y2="236"
                stroke="#F0C49D"
                strokeWidth="13.5"
                strokeLinecap="round"
              />
              <path
                d="M 882.2 269.6 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 882.5 253.9 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="887"
                cy="239.2"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="rf-mumyeong"
              transform="translate(0 0) rotate(0 903 295)"
            >
              <line
                x1="903"
                y1="295"
                x2="904"
                y2="247"
                stroke="#96603C"
                strokeWidth="14.7"
                strokeLinecap="round"
              />
              <line
                x1="903"
                y1="295"
                x2="904"
                y2="247"
                stroke="#F0C49D"
                strokeWidth="12.5"
                strokeLinecap="round"
              />
              <path
                d="M 899.2 275.8 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 899.5 262.4 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="904"
                cy="250.2"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>

            <g
              id="rf-soji"
              transform="translate(0 0) rotate(0 917 301)"
            >
              <line
                x1="917"
                y1="301"
                x2="919"
                y2="263"
                stroke="#96603C"
                strokeWidth="13.2"
                strokeLinecap="round"
              />
              <line
                x1="917"
                y1="301"
                x2="919"
                y2="263"
                stroke="#F0C49D"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M 913.6 285.8 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <path
                d="M 914.2 275.2 q 4.2 2.1 8.4 0"
                fill="none"
                stroke="#C69468"
                strokeWidth="0.9"
                opacity="0.85"
              />
              <ellipse
                cx="919"
                cy="266.2"
                rx="3.5"
                ry="4.3"
                fill="#F8E9D8"
                stroke="#C69468"
                strokeWidth="0.7"
              />
            </g>
          </g>

          <g id="fx" pointerEvents="none">
            <path
              id="yoseong-wave"
              d="M 596 259.2 q 6.5 -4.6 13 0 t 13 0 t 13 0 t 13 0"
              transform="translate(0 0)"
              fill="none"
              stroke="#2F6B5E"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0"
            />
            <g id="press-marks" opacity="0">
              <path
                d="M 427 264.5 q 4 2.8 8 0"
                fill="none"
                stroke="#5E2F1D"
                strokeWidth="1.1"
              />
              <path
                d="M 442 264.5 q 4 2.8 8 0"
                fill="none"
                stroke="#5E2F1D"
                strokeWidth="1.1"
              />
              <path
                d="M 456 264.5 q 4 2.8 8 0"
                fill="none"
                stroke="#5E2F1D"
                strokeWidth="1.1"
              />
            </g>
          </g>
        </g>
      </svg>
    );
  },
);

InstrumentStage.displayName = "InstrumentStage";

/**
 * 손 위에 올라가야 하는 이름표 레이어. 3D 손 캔버스 위에 같은 viewBox로 겹치며
 * (runtime.ts의 writeCamera가 두 SVG의 viewBox를 함께 쓴다) 포인터 입력은 받지 않는다.
 * 손가락 이름표는 3D 손이 켜지면 손 이동을 따라 움직이고, 꺼지면 제자리에 머문다.
 */
const InstrumentLabels = forwardRef<SVGSVGElement, InstrumentStageProps>(
  function InstrumentLabels(props, ref) {
    return (
      <svg
        {...props}
        ref={ref}
        id="stage-front"
        viewBox="36 96 978 349"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        focusable="false"
        fontFamily="'Noto Sans KR','Noto Sans CJK KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif"
      >
        <g id="labels" pointerEvents="none">
          <g id="part-labels">
            <text
              x="470"
              y="113.5"
              fontSize="10.5"
              fill="#5E2F1D"
              textAnchor="middle"
              fontWeight="600"
              stroke="#FBF6EB"
              strokeWidth="3.4"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              안족(雁足, 기러기발) — 줄을 받치는 이동식 기둥
            </text>
            <path
              d="M 358 116.5 Q 312 120 295 126"
              fill="none"
              stroke="#5E2F1D"
              strokeWidth="0.9"
            />
            <text
              x="930"
              y="113.5"
              fontSize="10"
              fill="#5E4526"
              textAnchor="end"
              fontWeight="600"
              stroke="#FBF6EB"
              strokeWidth="3.4"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              현침(絃枕) ▶
            </text>
            <text
              x="166"
              y="376"
              fontSize="10"
              fill="#7D6A50"
              textAnchor="middle"
              fontWeight="500"
            >
              봉미(鳳尾)
            </text>
            <text
              x="212"
              y="376"
              fontSize="10"
              fill="#7D6A50"
              textAnchor="middle"
              fontWeight="500"
            >
              부들(染尾)
            </text>
            <line
              x1="166"
              y1="366"
              x2="166"
              y2="361"
              stroke="#7D6A50"
              strokeWidth="0.9"
            />
            <line
              x1="206"
              y1="366"
              x2="196"
              y2="343.6"
              stroke="#7D6A50"
              strokeWidth="0.9"
            />
          </g>

          <g id="left-finger-labels">
            <g id="lbl-left-press">
              <text
                className="lbl-2d"
                x="414"
                y="251"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="end"
              >
                식지·장지·무명지
              </text>
              <text
                className="lbl-3d"
                x="414"
                y="251"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="end"
              >
                무명지·장지·식지
              </text>
              <line
                x1="416"
                y1="252"
                x2="427"
                y2="256"
                stroke="#2A241C"
                strokeWidth="0.8"
                opacity="0.75"
              />
            </g>
            <g id="lbl-left-moji">
              <text
                x="502"
                y="300"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="start"
              >
                모지
              </text>
              <line
                x1="500"
                y1="299"
                x2="494"
                y2="299"
                stroke="#2A241C"
                strokeWidth="0.8"
                opacity="0.75"
              />
            </g>
          </g>

          <g id="right-finger-labels">
            <g id="lbl-right-sikji">
              <g className="lbl-2d">
                <path
                  d="M 874 246 Q 864 252 862 262"
                  fill="none"
                  stroke="#9E3B2C"
                  strokeWidth="1.6"
                />
                <path d="M 862 262 l -2.6 -4.8 l 5.6 -0.4 Z" fill="#9E3B2C" />
              </g>
              <text
                x="856"
                y="232"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="end"
              >
                식지
              </text>
              <line
                x1="858"
                y1="234"
                x2="866"
                y2="240"
                stroke="#2A241C"
                strokeWidth="0.8"
                opacity="0.75"
              />
            </g>
            <g id="lbl-right-jangji">
              <text
                x="900"
                y="228"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="start"
              >
                장지
              </text>
              <line
                x1="898"
                y1="230"
                x2="889"
                y2="235"
                stroke="#2A241C"
                strokeWidth="0.8"
                opacity="0.75"
              />
            </g>
            <g id="lbl-right-moji">
              <text
                x="838"
                y="272"
                fontSize="9"
                fill="#2A241C"
                fontWeight="600"
                stroke="#FBF6EB"
                strokeWidth="3.4"
                paintOrder="stroke"
                strokeLinejoin="round"
                textAnchor="end"
              >
                모지
              </text>
              <line
                x1="840"
                y1="275"
                x2="845"
                y2="280"
                stroke="#2A241C"
                strokeWidth="0.8"
                opacity="0.75"
              />
            </g>
          </g>
        </g>
      </svg>
    );
  },
);

InstrumentLabels.displayName = "InstrumentLabels";

export { InstrumentStage, InstrumentLabels };
export default InstrumentStage;
