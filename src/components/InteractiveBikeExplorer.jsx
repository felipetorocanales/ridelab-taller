import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Calendar, Info, Sparkles, Wrench, X } from "lucide-react";
import { formatCLP } from "../services/storage";
import { buildBikeHotspots } from "../utils/bikeHotspots";
import { parseServiceDescription, parseServicePrice } from "../utils/serviceDisplay";

const BIKE_PART_IDS = new Set([
  "frame",
  "brakes",
  "wheels",
  "tubeless",
  "hubs",
  "bb",
  "drivetrain",
]);

function EnduroWorkshopSvg({ activePart }) {
  const isLit = (part) => activePart === part;
  const hasSelection = Boolean(activePart);
  const showBikeHighlight = BIKE_PART_IDS.has(activePart);

  const partStyle = (part, isBackground = false) => {
    if (isLit(part)) {
      return {
        opacity: 1,
        filter: "drop-shadow(0 0 11px rgba(245, 158, 11, 0.58))",
      };
    }
    if (isBackground) {
      return {
        opacity: hasSelection ? 0.24 : 0.48,
      };
    }
    return {
      opacity: hasSelection ? 0.4 : 0.94,
    };
  };

  const partColor = (part, normal = "#38342f", lit = "#f59e0b") =>
    isLit(part) ? lit : normal;

  const partStroke = (part, normal = "#6b655d", lit = "#fcd34d") =>
    isLit(part) ? lit : normal;

  // Pegboard hole coordinates for tools wall
  const pegXs = [68, 92, 116, 140, 164, 188, 212, 236, 260];
  const pegYs = [48, 72, 96, 120, 144];

  return (
    <svg
      viewBox="0 0 960 560"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Escena interactiva de taller RIDE LAB con herramientas, repuestos, ropa y bicicleta Propain Enduro"
    >
      <defs>
        <radialGradient id="bikeFloorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="workshopWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#26231f" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#161412" stopOpacity="0" />
        </linearGradient>

        {/* Per-component masks calibrated to true wheel centers (258.8, 403.7) & (700.4, 403.7) */}
        <mask id="mask-wheels">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          <circle cx="258.8" cy="403.7" r="110.0" fill="white" />
          <circle cx="700.4" cy="403.7" r="110.0" fill="white" />
          {/* Exclude rear cassette, caliper, derailleur, chain & rear stays */}
          <circle cx="258.8" cy="403.7" r="40" fill="black" />
          <ellipse cx="262" cy="364" rx="16" ry="10" fill="black" />
          <line
            x1="270"
            y1="424"
            x2="246"
            y2="476"
            stroke="black"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <line
            x1="260"
            y1="380"
            x2="416"
            y2="398"
            stroke="black"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <line
            x1="250"
            y1="478"
            x2="416"
            y2="434"
            stroke="black"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <line
            x1="276"
            y1="392"
            x2="414"
            y2="326"
            stroke="black"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <line
            x1="280"
            y1="410"
            x2="406"
            y2="419"
            stroke="black"
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Exclude front rotor, caliper & ZEB fork lower leg */}
          <circle cx="700.4" cy="403.7" r="38.5" fill="black" />
          <ellipse cx="672" cy="401" rx="15" ry="19" fill="black" />
          <line
            x1="627"
            y1="282"
            x2="696"
            y2="400"
            stroke="black"
            strokeWidth="28"
            strokeLinecap="round"
          />
        </mask>

        <mask id="mask-tubeless">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          <circle cx="258.8" cy="403.7" r="129.5" fill="white" />
          <circle cx="258.8" cy="403.7" r="110.0" fill="black" />
          <circle cx="700.4" cy="403.7" r="129.5" fill="white" />
          <circle cx="700.4" cy="403.7" r="110.0" fill="black" />
          {/* Exclude rear stays, ZEB fork & BB/chainring near rear tire edge */}
          <line
            x1="276"
            y1="392"
            x2="414"
            y2="326"
            stroke="black"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <line
            x1="280"
            y1="410"
            x2="406"
            y2="419"
            stroke="black"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <line
            x1="627"
            y1="282"
            x2="696"
            y2="400"
            stroke="black"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <circle cx="416.0" cy="413.5" r="30" fill="black" />
        </mask>

        <mask id="mask-brakes">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          {/* Exact 203mm front disc rotor (r=38) + front caliper */}
          <circle cx="700.4" cy="403.7" r="38" fill="white" />
          <ellipse cx="672" cy="401" rx="13" ry="17" fill="white" />
          {/* Exclude ZEB fork lower leg & front axle cap */}
          <line
            x1="646"
            y1="320"
            x2="694"
            y2="397"
            stroke="black"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle cx="700.4" cy="403.7" r="13" fill="black" />
          {/* Rear brake caliper peeking above rear dropout */}
          <ellipse cx="262" cy="364" rx="14" ry="8" fill="white" />
          {/* Brake lever & curved front brake hose */}
          <rect x="596" y="144" width="44" height="28" rx="8" fill="white" />
          <path
            d="M624 174 Q681 200 680 278"
            fill="none"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </mask>

        <mask id="mask-hubs">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          <circle cx="258.8" cy="403.7" r="15" fill="white" />
          <circle cx="700.4" cy="403.7" r="14" fill="white" />
        </mask>

        <mask id="mask-bb">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          <circle cx="416.0" cy="413.5" r="28" fill="white" />
          <rect x="412" y="403" width="68" height="22" rx="11" fill="white" />
        </mask>

        <mask id="mask-drivetrain">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          <circle cx="258.8" cy="403.7" r="39.5" fill="white" />
          <line
            x1="270"
            y1="424"
            x2="246"
            y2="476"
            stroke="white"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <line
            x1="260"
            y1="380"
            x2="416"
            y2="398"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="416"
            y1="434"
            x2="250"
            y2="478"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Exclude rear stays crossing over cassette */}
          <line
            x1="276"
            y1="392"
            x2="414"
            y2="326"
            stroke="black"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <line
            x1="280"
            y1="410"
            x2="406"
            y2="419"
            stroke="black"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <circle cx="258.8" cy="403.7" r="13" fill="black" />
        </mask>

        <mask id="mask-frame">
          <rect x="0" y="0" width="960" height="560" fill="black" />
          {/* Main frame, shock, dropper, saddle, cockpit & upper fork */}
          <rect x="295" y="128" width="375" height="330" fill="white" />
          {/* Punch out BOTH full wheels including outer knobby tires */}
          <circle cx="258.8" cy="403.7" r="130.5" fill="black" />
          <circle cx="700.4" cy="403.7" r="130.5" fill="black" />
          {/* Restore ONLY the tight seatstay, chainstay & front ZEB fork lower leg */}
          <line
            x1="276"
            y1="392"
            x2="414"
            y2="326"
            stroke="white"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <line
            x1="282"
            y1="411"
            x2="406"
            y2="419"
            stroke="white"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <line
            x1="627"
            y1="282"
            x2="696"
            y2="400"
            stroke="white"
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Keep hubs, cassette center & BB/crankset excluded */}
          <circle cx="258.8" cy="403.7" r="22" fill="black" />
          <circle cx="700.4" cy="403.7" r="17" fill="black" />
          <circle cx="416.0" cy="413.5" r="32" fill="black" />
          <rect x="408" y="400" width="90" height="28" rx="14" fill="black" />
        </mask>
      </defs>

      {/* Subtle Architectural Workshop Backdrop */}
      <g aria-hidden="true">
        <rect x="16" y="12" width="928" height="204" rx="16" fill="url(#workshopWallGrad)" />
        <line
          x1="28"
          y1="216"
          x2="932"
          y2="216"
          stroke="#44403c"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <line
          x1="316"
          y1="24"
          x2="316"
          y2="206"
          stroke="#44403c"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <line
          x1="646"
          y1="24"
          x2="646"
          y2="206"
          stroke="#44403c"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
      </g>

      {/* BACKGROUND 1: TABLERO DE HERRAMIENTAS (Left Wall) */}
      <g
        className="transition-opacity duration-200"
        style={partStyle("herramientas", true)}
      >
        <rect
          x="46"
          y="30"
          width="242"
          height="160"
          rx="10"
          fill={partColor("herramientas", "#1f1c19", "#451a03")}
          fillOpacity={isLit("herramientas") ? 0.55 : 0.7}
          stroke={partStroke("herramientas", "#57534e", "#f59e0b")}
          strokeWidth={isLit("herramientas") ? "2" : "1.4"}
        />
        {/* Pegboard dot grid */}
        {pegYs.map((py) =>
          pegXs.map((px) => (
            <circle
              key={`peg-${px}-${py}`}
              cx={px}
              cy={py}
              r="1.3"
              fill={partStroke("herramientas", "#57534e", "#fbbf24")}
              fillOpacity="0.4"
            />
          ))
        )}

        {/* Tool 1: Torque Wrench */}
        <g>
          <circle
            cx="84"
            cy="55"
            r="9"
            fill={partColor("herramientas", "#44403c", "#f59e0b")}
            stroke={partStroke("herramientas", "#78716c", "#fde68a")}
            strokeWidth="1.4"
          />
          <rect
            x="80"
            y="62"
            width="8"
            height="68"
            rx="3"
            fill={partColor("herramientas", "#44403c", "#f59e0b")}
          />
          <rect
            x="78"
            y="126"
            width="12"
            height="24"
            rx="4"
            fill={partColor("herramientas", "#292524", "#d97706")}
            stroke={partStroke("herramientas", "#78716c", "#fcd34d")}
            strokeWidth="1.2"
          />
        </g>

        {/* Tool 2: T-Handle Allen Wrench */}
        <g>
          <rect
            x="112"
            y="50"
            width="36"
            height="8"
            rx="4"
            fill={partColor("herramientas", "#44403c", "#fbbf24")}
          />
          <rect
            x="127"
            y="58"
            width="6"
            height="82"
            rx="2"
            fill={partColor("herramientas", "#57534e", "#f59e0b")}
          />
        </g>

        {/* Tool 3: Open-end / Cone Wrench */}
        <g>
          <path
            d="M167 52 A10 10 0 1 0 183 52 L179 62 L171 62 Z"
            fill={partColor("herramientas", "#44403c", "#fbbf24")}
          />
          <rect
            x="171"
            y="62"
            width="8"
            height="68"
            rx="3"
            fill={partColor("herramientas", "#44403c", "#f59e0b")}
          />
          <circle
            cx="175"
            cy="134"
            r="7"
            fill="none"
            stroke={partColor("herramientas", "#44403c", "#fcd34d")}
            strokeWidth="4"
          />
        </g>

        {/* Tool 4: Pliers / Chain Tool */}
        <g>
          <path
            d="M210 52 L218 76 L226 52 M214 78 L208 136 M222 78 L228 136"
            fill="none"
            stroke={partStroke("herramientas", "#78716c", "#fbbf24")}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="218"
            cy="77"
            r="4.5"
            fill={partColor("herramientas", "#292524", "#fde68a")}
          />
        </g>

        {/* Tool 5: Precision Screwdriver */}
        <g>
          <rect
            x="248"
            y="50"
            width="13"
            height="34"
            rx="5"
            fill={partColor("herramientas", "#44403c", "#f59e0b")}
            stroke={partStroke("herramientas", "#78716c", "#fde68a")}
            strokeWidth="1.2"
          />
          <rect
            x="252.5"
            y="84"
            width="4"
            height="58"
            rx="2"
            fill={partColor("herramientas", "#78716c", "#fcd34d")}
          />
        </g>

        <text
          x="167"
          y="179"
          textAnchor="middle"
          fill={partStroke("herramientas", "#a8a29e", "#fde68a")}
          fontSize="10"
          fontWeight="800"
          letterSpacing="2"
        >
          HERRAMIENTAS
        </text>
      </g>

      {/* BACKGROUND 2: ESTANTERÍA DE REPUESTOS (Center-Top Wall) */}
      <g
        className="transition-opacity duration-200"
        style={partStyle("repuestos", true)}
      >
        {/* Tubeless sealant bottle */}
        <g>
          <rect
            x="372"
            y="58"
            width="28"
            height="42"
            rx="6"
            fill={partColor("repuestos", "#38342f", "#d97706")}
            stroke={partStroke("repuestos", "#78716c", "#fcd34d")}
            strokeWidth="1.4"
          />
          <path
            d="M380 58 L383 44 L389 44 L392 58 Z"
            fill={partColor("repuestos", "#57534e", "#fbbf24")}
          />
        </g>

        {/* Sealed bearings & brake pads boxes */}
        <g>
          <rect
            x="416"
            y="68"
            width="44"
            height="32"
            rx="4"
            fill={partColor("repuestos", "#292524", "#b45309")}
            stroke={partStroke("repuestos", "#78716c", "#fde68a")}
            strokeWidth="1.4"
          />
          <circle
            cx="438"
            cy="84"
            r="8"
            fill="none"
            stroke={partStroke("repuestos", "#78716c", "#fef08a")}
            strokeWidth="2.5"
          />
          <rect
            x="424"
            y="48"
            width="28"
            height="20"
            rx="3"
            fill={partColor("repuestos", "#3f3b36", "#f59e0b")}
            stroke={partStroke("repuestos", "#78716c", "#fcd34d")}
            strokeWidth="1.2"
          />
        </g>

        {/* Spare cassette cog */}
        <g>
          <circle
            cx="504"
            cy="77"
            r="22"
            fill={partColor("repuestos", "#292524", "#92400e")}
            stroke={partStroke("repuestos", "#78716c", "#fbbf24")}
            strokeWidth="3.5"
            strokeDasharray="6 3"
          />
          <circle
            cx="504"
            cy="77"
            r="11"
            fill="none"
            stroke={partStroke("repuestos", "#57534e", "#fde68a")}
            strokeWidth="2"
          />
        </g>

        {/* Coiled spare tire / chain pack */}
        <g>
          <ellipse
            cx="566"
            cy="78"
            rx="16"
            ry="22"
            fill="none"
            stroke={partStroke("repuestos", "#57534e", "#f59e0b")}
            strokeWidth="8"
          />
          <ellipse
            cx="566"
            cy="78"
            rx="16"
            ry="22"
            fill="none"
            stroke={partStroke("repuestos", "#78716c", "#fde68a")}
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
        </g>

        {/* Floating Shelf Plank & Brackets */}
        <rect
          x="348"
          y="102"
          width="264"
          height="10"
          rx="4"
          fill={partColor("repuestos", "#44403c", "#f59e0b")}
          stroke={partStroke("repuestos", "#78716c", "#fde68a")}
          strokeWidth="1.2"
        />
        <path
          d="M376 112 L376 128 L392 112 M584 112 L584 128 L568 112"
          fill="none"
          stroke={partStroke("repuestos", "#57534e", "#fbbf24")}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <text
          x="480"
          y="129"
          textAnchor="middle"
          fill={partStroke("repuestos", "#a8a29e", "#fde68a")}
          fontSize="10"
          fontWeight="800"
          letterSpacing="2"
        >
          REPUESTOS
        </text>
      </g>

      {/* BACKGROUND 3: PERCHERO DE ROPA & MERCH (Right Wall) */}
      <g
        className="transition-opacity duration-200"
        style={partStyle("ropa", true)}
      >
        {/* Industrial Pipe Rack Frame */}
        <path
          d="M684 176 L684 44 L908 44 L908 176 M674 176 L694 176 M898 176 L918 176"
          fill="none"
          stroke={partStroke("ropa", "#57534e", "#fbbf24")}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Garment 1: Long-sleeve MTB Jersey */}
        <g>
          <path
            d="M736 44 Q736 52 722 59 M736 44 Q736 52 750 59"
            fill="none"
            stroke={partStroke("ropa", "#78716c", "#fde68a")}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M722 59 L701 76 L708 122 L719 120 L718 88 L718 148 L754 148 L754 88 L753 120 L764 122 L771 76 L750 59 Q736 67 722 59 Z"
            fill={partColor("ropa", "#38342f", "#d97706")}
            stroke={partStroke("ropa", "#78716c", "#fcd34d")}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>

        {/* Garment 2: Enduro Hoodie / Windbreaker */}
        <g>
          <path
            d="M808 44 Q808 52 794 59 M808 44 Q808 52 822 59"
            fill="none"
            stroke={partStroke("ropa", "#78716c", "#fde68a")}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M798 58 Q808 46 818 58 L839 74 L833 124 L824 122 L824 90 L824 152 L792 152 L792 90 L792 122 L783 124 L777 74 Z"
            fill={partColor("ropa", "#292524", "#f59e0b")}
            stroke={partStroke("ropa", "#78716c", "#fde68a")}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="808"
            y1="64"
            x2="808"
            y2="150"
            stroke={partStroke("ropa", "#57534e", "#fef08a")}
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        </g>

        {/* Enduro MTB Helmet on rack shelf */}
        <g>
          <line
            x1="850"
            y1="96"
            x2="906"
            y2="96"
            stroke={partStroke("ropa", "#57534e", "#fbbf24")}
            strokeWidth="3"
          />
          <path
            d="M857 94 C857 70, 889 68, 898 86 L904 90 L895 94 L857 94 Z"
            fill={partColor("ropa", "#38342f", "#f59e0b")}
            stroke={partStroke("ropa", "#78716c", "#fde68a")}
            strokeWidth="1.5"
          />
        </g>

        <text
          x="796"
          y="179"
          textAnchor="middle"
          fill={partStroke("ropa", "#a8a29e", "#fde68a")}
          fontSize="10"
          fontWeight="800"
          letterSpacing="2"
        >
          ROPA &amp; MERCH
        </text>
      </g>

      {/* FOREGROUND: PIXEL-ACCURATE PROPAIN ENDURO SILHOUETTE */}
      <g>
        <ellipse cx="480" cy="538" rx="355" ry="14" fill="url(#bikeFloorShadow)" />
        <line
          x1="90"
          y1="535"
          x2="870"
          y2="535"
          stroke="#44403c"
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeDasharray="4 6"
        />

        <image
          href="/enduro-propain-silhouette.png"
          x="124"
          y="128"
          width="712"
          height="408"
          preserveAspectRatio="xMidYMid meet"
          className="transition-opacity duration-200"
          style={{ opacity: hasSelection ? 0.42 : 0.96 }}
        />

        {showBikeHighlight ? (
          <image
            href="/enduro-propain-amber.png"
            x="124"
            y="128"
            width="712"
            height="408"
            preserveAspectRatio="xMidYMid meet"
            mask={`url(#mask-${activePart})`}
            style={{
              filter: "drop-shadow(0 0 2.5px rgba(245, 158, 11, 0.45))",
            }}
          />
        ) : null}
      </g>
    </svg>
  );
}

function TooltipServicePrice({ service }) {
  const priceInfo = useMemo(
    () => parseServicePrice(service.price, service.priceLabel, formatCLP),
    [service.price, service.priceLabel]
  );

  if (priceInfo.mode === "multi") {
    return (
      <div className="mt-1.5 flex flex-wrap gap-1">
        {priceInfo.variants.map((variant, idx) => (
          <span
            key={idx}
            className="inline-flex items-center rounded-md border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold tabular-nums text-amber-300"
          >
            {variant}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
      {priceInfo.prefix ? (
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
          {priceInfo.prefix}
        </span>
      ) : null}
      <span className="text-sm font-black tabular-nums text-amber-400">
        {priceInfo.main}
      </span>
      {priceInfo.mode === "note" && priceInfo.note ? (
        <span className="text-[10px] text-stone-400">({priceInfo.note})</span>
      ) : null}
    </div>
  );
}

function ZoneServicesCard({ zone, onClose, onOpenDetail, onSelectToBook }) {
  return (
    <div className="flex flex-col text-left">
      {/* Zone Header */}
      <div className="flex items-start justify-between gap-2 border-b border-stone-800 pb-3">
        <div>
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-400">
            <Wrench className="h-3 w-3" />
            {zone.group === "taller" ? "Zona del Taller · " : ""}
            {zone.services.length}{" "}
            {zone.services.length === 1 ? "ítem disponible" : "ítems disponibles"}
          </span>
          <h4 className="mt-0.5 text-sm font-black tracking-tight text-white">
            {zone.label}
          </h4>
          <p className="text-[11px] text-stone-400">{zone.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de componente"
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300 transition hover:bg-stone-700 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Services List */}
      <div className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
        {zone.services.map((service) => {
          const parsed = parseServiceDescription(service.description);
          const canBookDirectly = service.showInBooking !== false;

          return (
            <div
              key={service.id || service.code || service.name}
              className="rounded-xl border border-stone-800 bg-stone-950/75 p-3 transition hover:border-amber-500/40"
            >
              <p className="text-xs font-bold leading-snug text-white">
                {service.name}
              </p>

              <TooltipServicePrice service={service} />

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-stone-800/80 pt-2">
                {parsed.hasMoreDetail ? (
                  <button
                    type="button"
                    onClick={() => onOpenDetail(service)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-300 transition hover:text-amber-300"
                  >
                    <Info className="h-3 w-3 text-amber-400" />
                    <span>Ver detalles</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-medium text-stone-500">
                    Ítem directo
                  </span>
                )}

                {onSelectToBook ? (
                  <button
                    type="button"
                    onClick={() => onSelectToBook(service)}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-extrabold text-stone-950 transition hover:bg-amber-400 active:scale-95"
                  >
                    <Calendar className="h-3 w-3" />
                    <span>{canBookDirectly ? "Agendar" : "Consultar"}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getDesktopTooltipPosition(zone) {
  switch (zone.placement) {
    case "left-top":
      return {
        right: `calc(${100 - zone.x}% + 22px)`,
        top: "8%",
      };
    case "left-mid":
      return {
        right: `calc(${100 - zone.x}% + 22px)`,
        top: "18%",
      };
    case "left-bottom":
      return {
        right: `calc(${100 - zone.x}% + 22px)`,
        bottom: "8%",
      };
    case "right-mid":
      return {
        left: `calc(${zone.x}% + 22px)`,
        top: "18%",
      };
    case "right-bottom":
      return {
        left: `calc(${zone.x}% + 22px)`,
        bottom: "8%",
      };
    case "right-top":
    default:
      return {
        left: `calc(${zone.x}% + 22px)`,
        top: "8%",
      };
  }
}

export default function InteractiveBikeExplorer({
  services = [],
  onOpenDetail,
  onSelectToBook,
}) {
  const hotspots = useMemo(() => buildBikeHotspots(services), [services]);
  const [hoveredId, setHoveredId] = useState(null);
  const [pinnedId, setPinnedId] = useState(null);
  const closeTimerRef = useRef(null);
  const containerRef = useRef(null);

  const activeId = pinnedId || hoveredId;
  const activeZone = useMemo(
    () => hotspots.find((z) => z.id === activeId) || null,
    [hotspots, activeId]
  );

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      setHoveredId(null);
    }, 200);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    const handlePointerDownOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDownOutside);

    return () => {
      cancelScheduledClose();
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, []);

  if (hotspots.length === 0) return null;

  const handleOpenDetailFromTooltip = (service) => {
    setPinnedId(null);
    setHoveredId(null);
    if (onOpenDetail) onOpenDetail(service);
  };

  const handleBookFromTooltip = (service) => {
    setPinnedId(null);
    setHoveredId(null);
    if (onSelectToBook) onSelectToBook(service);
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-3xl border border-stone-800 bg-gradient-to-br from-[#191816] via-[#211e1a] to-[#141311] p-4 sm:p-6 text-white shadow-2xl"
    >
      {/* Subtle studio backdrop layer clipped cleanly to rounded corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(214, 211, 209, 0.35) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-72 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      {/* Header Row */}
      <div className="relative z-10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
            <Sparkles className="h-3 w-3" />
            Explorador interactivo
          </span>
          <h3 className="mt-1.5 text-base font-black tracking-tight text-white sm:text-lg">
            Explora nuestro taller y tu Enduro
          </h3>
          <p className="text-[11px] text-stone-400 sm:text-xs">
            Pasa el mouse o toca cualquier zona de la bicicleta o del taller para ver mantenciones, repuestos, herramientas o ropa.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-stone-700/80 bg-stone-900/70 px-3 py-1 text-[11px] font-semibold text-stone-300">
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span>{hotspots.length} zonas activas</span>
        </div>
      </div>

      {/* Workshop + Bike Canvas & Hotspots Stage */}
      <div className="relative z-20 mt-3 mx-auto w-full max-w-4xl">
        <div className="relative aspect-[960/560] w-full">
          <EnduroWorkshopSvg activePart={activeZone?.svgPart || null} />

          {/* Interactive Hotspots */}
          {hotspots.map((zone) => {
            const isActive = activeId === zone.id;
            const isWorkshopWall = zone.group === "taller";
            return (
              <div
                key={zone.id}
                style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                onMouseEnter={() => {
                  cancelScheduledClose();
                  setHoveredId(zone.id);
                }}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  onClick={() =>
                    setPinnedId((prev) => (prev === zone.id ? null : zone.id))
                  }
                  aria-label={`${zone.label} (${zone.services.length} ítems)`}
                  aria-expanded={isActive}
                  className={`group relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 sm:h-8 sm:w-8 ${
                    isActive
                      ? "scale-110 border-amber-200 bg-amber-500 text-stone-950 shadow-[0_0_20px_rgba(245,158,11,0.75)]"
                      : isWorkshopWall
                      ? "border-amber-300/60 bg-stone-900/95 text-amber-200 shadow-lg hover:scale-110 hover:border-amber-200 hover:bg-amber-500 hover:text-stone-950"
                      : "border-amber-300/70 bg-stone-900/90 text-amber-300 shadow-lg hover:scale-110 hover:border-amber-200 hover:bg-amber-500 hover:text-stone-950"
                  }`}
                >
                  {!isActive ? (
                    <span className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/40 animate-ping" />
                  ) : null}
                  <span className="relative text-[10px] font-black tabular-nums">
                    {zone.services.length}
                  </span>
                </button>

                {/* Micro-tag when idle on lg+ */}
                {!isActive ? (
                  <span className="pointer-events-none absolute left-1/2 top-full mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-stone-700/80 bg-stone-950/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-stone-200 shadow lg:block">
                    {zone.shortLabel}
                  </span>
                ) : null}
              </div>
            );
          })}

          {/* Desktop Floating Tooltip (md+) */}
          {activeZone ? (
            <div
              style={getDesktopTooltipPosition(activeZone)}
              onMouseEnter={cancelScheduledClose}
              onMouseLeave={scheduleClose}
              className="animate-fade-in absolute z-30 hidden w-72 rounded-2xl border border-stone-700/90 bg-stone-900/95 p-4 shadow-2xl backdrop-blur-md md:block lg:w-80"
            >
              <ZoneServicesCard
                zone={activeZone}
                onClose={() => {
                  setPinnedId(null);
                  setHoveredId(null);
                }}
                onOpenDetail={handleOpenDetailFromTooltip}
                onSelectToBook={handleBookFromTooltip}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Docked Inspection Panel */}
      {activeZone ? (
        <div className="animate-sheet-in relative z-20 mt-3 rounded-2xl border border-stone-700/90 bg-stone-900/95 p-4 shadow-xl md:hidden">
          <ZoneServicesCard
            zone={activeZone}
            onClose={() => {
              setPinnedId(null);
              setHoveredId(null);
            }}
            onOpenDetail={handleOpenDetailFromTooltip}
            onSelectToBook={handleBookFromTooltip}
          />
        </div>
      ) : (
        <p className="relative z-10 mt-2 text-center text-[11px] text-stone-400 md:hidden">
          Toca un punto numerado en la bicicleta o taller, o elige una zona abajo
        </p>
      )}

      {/* Bottom Quick-Select Component Pills */}
      <div className="no-scrollbar relative z-10 mt-4 flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:justify-center">
        {hotspots.map((zone) => {
          const isActive = activeId === zone.id;
          return (
            <button
              key={`pill-${zone.id}`}
              type="button"
              onMouseEnter={() => {
                cancelScheduledClose();
                setHoveredId(zone.id);
              }}
              onMouseLeave={scheduleClose}
              onClick={() =>
                setPinnedId((prev) => (prev === zone.id ? null : zone.id))
              }
              className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                isActive
                  ? "border-amber-400 bg-amber-500 text-stone-950 shadow-sm"
                  : "border-stone-700/90 bg-stone-900/75 text-stone-300 hover:border-amber-400/60 hover:text-white"
              }`}
            >
              <span>{zone.shortLabel}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold tabular-nums ${
                  isActive
                    ? "bg-stone-950/20 text-stone-950"
                    : "bg-stone-800 text-amber-300"
                }`}
              >
                {zone.services.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
