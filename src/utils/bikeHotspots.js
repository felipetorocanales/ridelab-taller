export const BIKE_HOTSPOT_DEFINITIONS = [
  {
    id: "mantencion",
    label: "Cuadro & Suspensión",
    shortLabel: "Suspensión",
    subtitle: "Mantención integral y pivotes",
    x: 49.8,
    y: 47.7,
    placement: "right-top",
    svgPart: "frame",
    match: (s) => s.category === "mantencion",
  },
  {
    id: "frenos",
    label: "Frenos Hidráulicos",
    shortLabel: "Frenos",
    subtitle: "Purgado, pistones y discos",
    x: 73.3,
    y: 60.8,
    placement: "left-mid",
    svgPart: "brakes",
    match: (s) => s.category === "frenos",
  },
  {
    id: "ruedas",
    label: "Ruedas & Enrayado",
    shortLabel: "Ruedas",
    subtitle: "Armado, tensión y centrado",
    x: 15.4,
    y: 48.5,
    placement: "right-top",
    svgPart: "wheels",
    match: (s) => s.category === "ruedas",
  },
  {
    id: "tubeless",
    label: "Tubeless & Sellado",
    shortLabel: "Tubeless",
    subtitle: "Cinta, válvulas y líquido sellante",
    x: 86.3,
    y: 81.5,
    placement: "left-bottom",
    svgPart: "tubeless",
    match: (s) => s.category === "tubeless" || s.category === "neumaticos",
  },
  {
    id: "mazas",
    label: "Mazas & Rodamientos",
    shortLabel: "Mazas",
    subtitle: "Desarme, núcleo y rodamientos",
    x: 22.9,
    y: 66.3,
    placement: "right-bottom",
    svgPart: "hubs",
    match: (s) =>
      s.category === "rodamientos" &&
      !/(motor|eje central|pedalier)/i.test(s.name || ""),
  },
  {
    id: "motor",
    label: "Motor / Eje Central",
    shortLabel: "Eje Central",
    subtitle: "Limpieza, lubricación y ajuste",
    x: 46.0,
    y: 68.3,
    placement: "right-bottom",
    svgPart: "bb",
    match: (s) =>
      s.category === "rodamientos" &&
      /(motor|eje central|pedalier)/i.test(s.name || ""),
  },
  {
    id: "ajustes",
    label: "Transmisión & Ajustes",
    shortLabel: "Cambios",
    subtitle: "Calibración fina y puesta a punto",
    x: 29.0,
    y: 79.2,
    placement: "right-bottom",
    svgPart: "drivetrain",
    match: (s) => s.category === "ajustes",
  },
];

export function buildBikeHotspots(services = []) {
  return BIKE_HOTSPOT_DEFINITIONS.map((def) => ({
    ...def,
    services: services.filter((s) => def.match(s)),
  })).filter((zone) => zone.services.length > 0);
}
