export const CATEGORY_META = {
  mantencion: {
    order: 1,
    label: "Mantenciones",
    shortLabel: "Mantención",
    iconKey: "wrench",
  },
  frenos: {
    order: 2,
    label: "Frenos",
    shortLabel: "Frenos",
    iconKey: "disc",
  },
  ruedas: {
    order: 3,
    label: "Ruedas",
    shortLabel: "Ruedas",
    iconKey: "circle",
  },
  tubeless: {
    order: 4,
    label: "Tubeless",
    shortLabel: "Tubeless",
    iconKey: "droplets",
  },
  rodamientos: {
    order: 5,
    label: "Mazas y Motor",
    shortLabel: "Mazas y Motor",
    iconKey: "cog",
  },
  ajustes: {
    order: 6,
    label: "Ajustes",
    shortLabel: "Ajustes",
    iconKey: "sliders",
  },
  repuestos: {
    order: 7,
    label: "Repuestos",
    shortLabel: "Repuestos",
    iconKey: "package",
  },
  herramientas: {
    order: 8,
    label: "Herramientas",
    shortLabel: "Herramientas",
    iconKey: "hammer",
  },
  neumaticos: {
    order: 9,
    label: "Neumáticos",
    shortLabel: "Neumáticos",
    iconKey: "circle",
  },
  ropa: {
    order: 10,
    label: "Ropa & Merch",
    shortLabel: "Ropa",
    iconKey: "shirt",
  },
  otro: {
    order: 99,
    label: "Otros",
    shortLabel: "Otro",
    iconKey: "sparkles",
  },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.otro;
}

export function sortServicesByCategory(services = []) {
  return [...services].sort((a, b) => {
    const orderDiff = getCategoryMeta(a.category).order - getCategoryMeta(b.category).order;
    if (orderDiff !== 0) return orderDiff;
    return (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0);
  });
}

const BULLET_LINE_RE = /^(?:\*|-|•)\s+(.*)$/;
const IMPORTANT_PREFIX_RE = /^importante\s*:\s*/i;
const ZONE_MARKER_RE = /\n?\[\[zona:[a-z0-9_-]+\]\]/gi;

export function parseServiceDescription(rawText) {
  const normalized = (rawText || "")
    .replace(/\r\n?/g, "\n")
    .replace(ZONE_MARKER_RE, "")
    .trim();
  if (!normalized) {
    return {
      subtitle: null,
      blocks: [],
      summary: "",
      bulletCount: 0,
      hasImportant: false,
      hasMoreDetail: false,
    };
  }

  const lines = normalized.split("\n");
  const blocks = [];
  let paraLines = [];
  let currentBullets = null;

  const flushParagraph = () => {
    if (paraLines.length === 0) return;
    const text = paraLines.join(" ").trim();
    paraLines = [];
    if (!text) return;
    if (IMPORTANT_PREFIX_RE.test(text)) {
      blocks.push({
        type: "important",
        text: text.replace(IMPORTANT_PREFIX_RE, "").trim(),
      });
    } else {
      blocks.push({ type: "paragraph", text });
    }
  };

  const flushBullets = () => {
    if (!currentBullets || currentBullets.items.length === 0) {
      currentBullets = null;
      return;
    }
    blocks.push(currentBullets);
    currentBullets = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      continue;
    }

    const bulletMatch = trimmed.match(BULLET_LINE_RE);
    if (bulletMatch) {
      flushParagraph();
      if (!currentBullets) {
        let title = null;
        const prev = blocks[blocks.length - 1];
        if (prev && prev.type === "paragraph" && prev.text.trim().endsWith(":")) {
          title = blocks.pop().text.trim();
        }
        currentBullets = { type: "bullets", title, items: [] };
      }
      const itemText = bulletMatch[1].trim();
      if (itemText) {
        currentBullets.items.push(itemText);
      }
      continue;
    }

    flushBullets();
    if (IMPORTANT_PREFIX_RE.test(trimmed) && paraLines.length > 0) {
      flushParagraph();
    }
    paraLines.push(trimmed);
  }

  flushParagraph();
  flushBullets();

  let subtitle = null;
  if (
    blocks.length > 1 &&
    blocks[0].type === "paragraph" &&
    blocks[0].text.length <= 75 &&
    !blocks[0].text.endsWith(".") &&
    !blocks[0].text.endsWith(":")
  ) {
    subtitle = blocks.shift().text;
  }

  const firstPara = blocks.find((b) => b.type === "paragraph")?.text || "";
  const firstBullet = blocks.find((b) => b.type === "bullets")?.items?.[0] || "";
  const summary = firstPara || subtitle || firstBullet || "";

  const bulletCount = blocks.reduce(
    (acc, b) => acc + (b.type === "bullets" ? b.items.length : 0),
    0
  );
  const hasImportant = blocks.some((b) => b.type === "important");
  const paragraphCount = blocks.filter((b) => b.type === "paragraph").length;
  const hasMoreDetail =
    bulletCount > 0 ||
    hasImportant ||
    paragraphCount > 1 ||
    normalized.length > 130;

  return {
    subtitle,
    blocks,
    summary,
    bulletCount,
    hasImportant,
    hasMoreDetail,
  };
}

export function parseServicePrice(price, priceLabel, formatCLP) {
  const rawLabel = (priceLabel || "").trim();
  const formattedBase = formatCLP(price);

  if (!rawLabel) {
    return {
      mode: "single",
      prefix: "",
      main: formattedBase,
      variants: [],
    };
  }

  if (/^desde\s+/i.test(rawLabel) && rawLabel.length <= 18) {
    return {
      mode: "single",
      prefix: "Desde",
      main: rawLabel.replace(/^desde\s+/i, "").trim(),
      variants: [],
    };
  }

  if (rawLabel.length <= 16) {
    return {
      mode: "single",
      prefix: "",
      main: rawLabel,
      variants: [],
    };
  }

  if (rawLabel.includes(",")) {
    const variants = rawLabel
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1));

    if (variants.length > 0) {
      return {
        mode: "multi",
        prefix: "",
        main: "",
        variants,
      };
    }
  }

  return {
    mode: "note",
    prefix: "",
    main: formattedBase,
    note: rawLabel,
    variants: [],
  };
}
