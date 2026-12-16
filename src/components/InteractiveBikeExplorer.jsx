import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Calendar, Info, Sparkles, Wrench, X } from "lucide-react";
import { formatCLP } from "../services/storage";
import { buildBikeHotspots } from "../utils/bikeHotspots";
import { parseServiceDescription, parseServicePrice } from "../utils/serviceDisplay";

function EnduroBikeSvg({ activePart }) {
  const isLit = (part) => activePart === part;
  const hasSelection = Boolean(activePart);

  const partStyle = (part) => {
    if (isLit(part)) {
      return {
        opacity: 1,
        filter: "drop-shadow(0 0 10px rgba(245, 158, 11, 0.55))",
      };
    }
    return {
      opacity: hasSelection ? 0.42 : 0.94,
    };
  };

  const partColor = (part, normal = "#38342f", lit = "#f59e0b") =>
    isLit(part) ? lit : normal;

  const partStroke = (part, normal = "#6b655d", lit = "#fcd34d") =>
    isLit(part) ? lit : normal;

  // Generate radial spoke angles once cleanly
  const spokeAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <svg
      viewBox="0 0 960 520"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Silueta interactiva de bicicleta MTB Enduro de doble suspensión"
    >
      <defs>
        <radialGradient id="bikeFloorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Contact floor shadow */}
      <ellipse cx="480" cy="486" rx="385" ry="18" fill="url(#bikeFloorShadow)" />
      <line
        x1="70"
        y1="482"
        x2="890"
        y2="482"
        stroke="#44403c"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />

      {/* 1. WHEELS (spokes + rims + tires) */}
      <g className="transition-opacity duration-200" style={partStyle("wheels")}>
        {[220, 740].map((cx) => (
          <g key={`wheel-${cx}`}>
            {/* Spokes */}
            {spokeAngles.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = cx + Math.cos(rad) * 18;
              const y1 = 345 + Math.sin(rad) * 18;
              const x2 = cx + Math.cos(rad + 0.16) * 102;
              const y2 = 345 + Math.sin(rad + 0.16) * 102;
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={partStroke("wheels", "#57534e", "#fbbf24")}
                  strokeWidth="1.35"
                  strokeOpacity={isLit("wheels") ? 0.9 : 0.65}
                />
              );
            })}
            {/* Rim hoop */}
            <circle
              cx={cx}
              cy="345"
              r="105"
              fill="none"
              stroke={partStroke("wheels", "#78716c", "#fcd34d")}
              strokeWidth="5"
            />
            {/* Enduro tire body */}
            <circle
              cx={cx}
              cy="345"
              r="121"
              fill="none"
              stroke={partColor("wheels", "#1c1917", "#b45309")}
              strokeWidth="26"
            />
            {/* Outer sidewall + knobby tread profile */}
            <circle
              cx={cx}
              cy="345"
              r="134"
              fill="none"
              stroke={partStroke("wheels", "#44403c", "#f59e0b")}
              strokeWidth="4.5"
              strokeDasharray="8 7"
            />
          </g>
        ))}
      </g>

      {/* 2. TUBELESS LAYER (tire bead + valve stems) */}
      <g className="transition-opacity duration-200" style={partStyle("tubeless")}>
        {[220, 740].map((cx, idx) => (
          <g key={`tubeless-${cx}`}>
            <circle
              cx={cx}
              cy="345"
              r="110"
              fill="none"
              stroke={partStroke("tubeless", "#57534e", "#fbbf24")}
              strokeWidth={isLit("tubeless") ? "4" : "2"}
              strokeDasharray={isLit("tubeless") ? "none" : "10 6"}
              strokeOpacity={isLit("tubeless") ? 0.95 : 0.4}
            />
            <circle
              cx={cx}
              cy="345"
              r="130"
              fill="none"
              stroke={partStroke("tubeless", "#3f3b36", "#f59e0b")}
              strokeWidth={isLit("tubeless") ? "3.5" : "1.5"}
              strokeOpacity={isLit("tubeless") ? 0.9 : 0.35}
            />
            {/* Presta tubeless valve stem */}
            <line
              x1={idx === 1 ? cx + 74 : cx - 74}
              y1="418"
              x2={idx === 1 ? cx + 63 : cx - 63}
              y2="407"
              stroke={partStroke("tubeless", "#a8a29e", "#fde68a")}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx={idx === 1 ? cx + 62 : cx - 62}
              cy="406"
              r="3.2"
              fill={partColor("tubeless", "#d6d3d1", "#fef08a")}
            />
          </g>
        ))}
      </g>

      {/* 3. HYDRAULIC DISC BRAKES (203mm front / 180mm rear rotors + calipers) */}
      <g className="transition-opacity duration-200" style={partStyle("brakes")}>
        {/* Rear 180mm rotor */}
        <circle
          cx="220"
          cy="345"
          r="40"
          fill="none"
          stroke={partStroke("brakes", "#78716c", "#fbbf24")}
          strokeWidth="5"
          strokeDasharray="11 4"
        />
        <circle
          cx="220"
          cy="345"
          r="30"
          fill="none"
          stroke={partStroke("brakes", "#57534e", "#f59e0b")}
          strokeWidth="2"
        />
        {/* Rear caliper */}
        <path
          d="M244 313 L264 319 L258 339 L240 331 Z"
          fill={partColor("brakes", "#57534e", "#f59e0b")}
          stroke={partStroke("brakes", "#a8a29e", "#fde68a")}
          strokeWidth="1.5"
        />

        {/* Front 203mm rotor */}
        <circle
          cx="740"
          cy="345"
          r="46"
          fill="none"
          stroke={partStroke("brakes", "#78716c", "#fbbf24")}
          strokeWidth="5.5"
          strokeDasharray="12 4"
        />
        <circle
          cx="740"
          cy="345"
          r="35"
          fill="none"
          stroke={partStroke("brakes", "#57534e", "#f59e0b")}
          strokeWidth="2"
        />
        {/* Front caliper on fork lower */}
        <path
          d="M694 306 L714 298 L720 322 L700 329 Z"
          fill={partColor("brakes", "#57534e", "#f59e0b")}
          stroke={partStroke("brakes", "#a8a29e", "#fde68a")}
          strokeWidth="1.5"
        />
        {/* Cockpit brake lever silhouette */}
        <path
          d="M626 130 L648 139"
          stroke={partStroke("brakes", "#78716c", "#fbbf24")}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>

      {/* 4. FULL-SUSPENSION ENDURO FRAME, FORK, ROCKER & REAR SHOCK */}
      <g className="transition-opacity duration-200" style={partStyle("frame")}>
        {/* Rear triangle seatstay & chainstay */}
        <line
          x1="220"
          y1="345"
          x2="442"
          y2="355"
          stroke={partColor("frame", "#3a3530", "#d97706")}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <line
          x1="220"
          y1="345"
          x2="372"
          y2="232"
          stroke={partColor("frame", "#3a3530", "#d97706")}
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* Main frame tubes: Down tube, Top tube, Seat tube, Head tube */}
        <path
          d="M442 355 L616 196 L598 158 L376 222 L366 178"
          fill="none"
          stroke={partColor("frame", "#332f2a", "#f59e0b")}
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="442"
          y1="355"
          x2="366"
          y2="178"
          stroke={partColor("frame", "#332f2a", "#f59e0b")}
          strokeWidth="18"
          strokeLinecap="round"
        />
        {/* Seat-tube gusset */}
        <line
          x1="372"
          y1="196"
          x2="404"
          y2="218"
          stroke={partColor("frame", "#292524", "#d97706")}
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* Slack Enduro Head tube */}
        <line
          x1="595"
          y1="150"
          x2="620"
          y2="205"
          stroke={partColor("frame", "#44403c", "#fbbf24")}
          strokeWidth="25"
          strokeLinecap="round"
        />

        {/* Rocker link & trunnion piggyback rear shock */}
        <polygon
          points="366,232 438,236 410,256 382,250"
          fill={partColor("frame", "#57534e", "#fcd34d")}
          stroke={partStroke("frame", "#78716c", "#fef08a")}
          strokeWidth="1.5"
        />
        {/* Shock shaft + main body */}
        <line
          x1="436"
          y1="240"
          x2="526"
          y2="286"
          stroke={partStroke("frame", "#a8a29e", "#fde68a")}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <line
          x1="448"
          y1="246"
          x2="496"
          y2="271"
          stroke={partStroke("frame", "#292524", "#b45309")}
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Piggyback reservoir */}
        <line
          x1="444"
          y1="261"
          x2="478"
          y2="278"
          stroke={partStroke("frame", "#57534e", "#fbbf24")}
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Dropper seatpost & Enduro saddle */}
        <line
          x1="366"
          y1="178"
          x2="352"
          y2="130"
          stroke={partStroke("frame", "#a8a29e", "#fcd34d")}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M302 126 Q348 118 396 130 L388 138 Q345 133 305 135 Z"
          fill={partColor("frame", "#292524", "#d97706")}
          stroke={partStroke("frame", "#57534e", "#fbbf24")}
          strokeWidth="1.5"
        />

        {/* Stem & riser handlebar */}
        <line
          x1="595"
          y1="150"
          x2="618"
          y2="132"
          stroke={partColor("frame", "#44403c", "#fbbf24")}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M606 131 L624 126 L646 125"
          fill="none"
          stroke={partColor("frame", "#292524", "#fcd34d")}
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* 170mm Enduro Single-Crown Fork */}
        {/* Stanchion */}
        <line
          x1="620"
          y1="205"
          x2="684"
          y2="279"
          stroke={partStroke("frame", "#a8a29e", "#fde68a")}
          strokeWidth="13"
          strokeLinecap="round"
        />
        {/* Lower leg */}
        <line
          x1="680"
          y1="274"
          x2="740"
          y2="345"
          stroke={partColor("frame", "#3a3530", "#f59e0b")}
          strokeWidth="19"
          strokeLinecap="round"
        />
        {/* Fork arch */}
        <path
          d="M674 268 Q696 258 702 280"
          fill="none"
          stroke={partColor("frame", "#44403c", "#fbbf24")}
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Subtle frame contour highlight */}
        <path
          d="M442 355 L616 196 L598 158 L376 222"
          fill="none"
          stroke={partStroke("frame", "#57534e", "#fef08a")}
          strokeWidth="1.4"
          strokeOpacity="0.65"
        />
      </g>

      {/* 5. DRIVETRAIN (12-speed cassette, chain, rear derailleur) */}
      <g className="transition-opacity duration-200" style={partStyle("drivetrain")}>
        {/* 12-speed Eagle cassette */}
        <circle
          cx="220"
          cy="345"
          r="42"
          fill={partColor("drivetrain", "#292524", "#92400e")}
          fillOpacity="0.7"
          stroke={partStroke("drivetrain", "#6b655d", "#fbbf24")}
          strokeWidth="2.5"
          strokeDasharray="6 3"
        />
        <circle
          cx="220"
          cy="345"
          r="26"
          fill="none"
          stroke={partStroke("drivetrain", "#57534e", "#fcd34d")}
          strokeWidth="2"
        />
        {/* Upper and lower chain runs */}
        <line
          x1="224"
          y1="303"
          x2="442"
          y2="323"
          stroke={partStroke("drivetrain", "#78716c", "#fcd34d")}
          strokeWidth="3.2"
          strokeDasharray="6 3"
        />
        <line
          x1="442"
          y1="387"
          x2="274"
          y2="416"
          stroke={partStroke("drivetrain", "#78716c", "#fcd34d")}
          strokeWidth="3.2"
          strokeDasharray="6 3"
        />
        {/* Rear derailleur body + cage + pulleys */}
        <path
          d="M220 345 L248 374 L276 416 L262 422 L238 380 Z"
          fill={partColor("drivetrain", "#44403c", "#f59e0b")}
          stroke={partStroke("drivetrain", "#78716c", "#fde68a")}
          strokeWidth="1.5"
        />
        <circle
          cx="248"
          cy="377"
          r="7.5"
          fill={partColor("drivetrain", "#292524", "#b45309")}
          stroke={partStroke("drivetrain", "#a8a29e", "#fef08a")}
          strokeWidth="2"
        />
        <circle
          cx="271"
          cy="414"
          r="8.5"
          fill={partColor("drivetrain", "#292524", "#b45309")}
          stroke={partStroke("drivetrain", "#a8a29e", "#fef08a")}
          strokeWidth="2"
        />
      </g>

      {/* 6. BOTTOM BRACKET / MOTOR (EJE CENTRAL) & CRANKSET */}
      <g className="transition-opacity duration-200" style={partStyle("bb")}>
        <circle
          cx="442"
          cy="355"
          r="33"
          fill={partColor("bb", "#292524", "#92400e")}
          stroke={partStroke("bb", "#78716c", "#fbbf24")}
          strokeWidth="3"
          strokeDasharray="7 3"
        />
        <circle
          cx="442"
          cy="355"
          r="19"
          fill={partColor("bb", "#44403c", "#f59e0b")}
          stroke={partStroke("bb", "#a8a29e", "#fde68a")}
          strokeWidth="2"
        />
        {/* Crank arm & flat pedal */}
        <line
          x1="442"
          y1="355"
          x2="504"
          y2="392"
          stroke={partColor("bb", "#57534e", "#fbbf24")}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <rect
          x="488"
          y="386"
          width="34"
          height="10"
          rx="4"
          fill={partColor("bb", "#292524", "#f59e0b")}
          stroke={partStroke("bb", "#78716c", "#fde68a")}
          strokeWidth="1.5"
        />
      </g>

      {/* 7. HUBS & THRU-AXLES */}
      <g className="transition-opacity duration-200" style={partStyle("hubs")}>
        {[220, 740].map((cx) => (
          <g key={`hub-${cx}`}>
            <circle
              cx={cx}
              cy="345"
              r="17"
              fill={partColor("hubs", "#44403c", "#f59e0b")}
              stroke={partStroke("hubs", "#a8a29e", "#fde68a")}
              strokeWidth="2.5"
            />
            <circle
              cx={cx}
              cy="345"
              r="6"
              fill={partColor("hubs", "#1c1917", "#fef08a")}
            />
          </g>
        ))}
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
            {zone.services.length}{" "}
            {zone.services.length === 1 ? "servicio disponible" : "servicios disponibles"}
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
                    Servicio directo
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
    case "left-mid":
      return {
        right: `calc(${100 - zone.x}% + 22px)`,
        top: "12%",
      };
    case "left-bottom":
      return {
        right: `calc(${100 - zone.x}% + 22px)`,
        bottom: "8%",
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
        top: "10%",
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
            Explora tu Enduro por componente
          </h3>
          <p className="text-[11px] text-stone-400 sm:text-xs">
            Pasa el mouse o toca un punto para ver mantenciones, detalles y agendar.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-stone-700/80 bg-stone-900/70 px-3 py-1 text-[11px] font-semibold text-stone-300">
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span>{hotspots.length} zonas activas</span>
        </div>
      </div>

      {/* Bike Canvas + Hotspots Stage */}
      <div className="relative z-20 mt-3 mx-auto w-full max-w-4xl">
        <div className="relative aspect-[960/520] w-full">
          <EnduroBikeSvg activePart={activeZone?.svgPart || null} />

          {/* Interactive Hotspots */}
          {hotspots.map((zone) => {
            const isActive = activeId === zone.id;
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
                  aria-label={`${zone.label} (${zone.services.length} servicios)`}
                  aria-expanded={isActive}
                  className={`group relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 sm:h-8 sm:w-8 ${
                    isActive
                      ? "scale-110 border-amber-200 bg-amber-500 text-stone-950 shadow-[0_0_20px_rgba(245,158,11,0.75)]"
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

                {/* Quick floating micro-tag when idle on lg+ or active */}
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
          Toca un punto numerado en la bicicleta o elige una parte abajo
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
