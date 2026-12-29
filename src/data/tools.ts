export const toolCategories = [
  "Serial Tools",
  "US Banknotes",
  "International Banknotes",
  "Research Tools",
  "Collection",
] as const;

export type ToolCategory = (typeof toolCategories)[number];
export type ToolId =
  | "fancy"
  | "birthday"
  | "bulk"
  | "duplicate-star"
  | "star-note"
  | "one-dollar"
  | "two-dollar"
  | "1976-two-dollar"
  | "rare-dollar"
  | "silver-certificate"
  | "australian"
  | "uk"
  | "money-lookup"
  | "print-run"
  | "collection";

export interface ToolDefinition {
  id: ToolId;
  title: string;
  description: string;
  href: `/${string}/`;
  category: ToolCategory;
  related: ToolId[];
}

export const toolRegistry: ToolDefinition[] = [
  {
    id: "fancy",
    title: "Fancy Serial Number Checker",
    description:
      "Check a banknote serial for repeating, palindrome, ladder, low and other numerical patterns.",
    href: "/fancy-serial-number-checker/",
    category: "Serial Tools",
    related: ["birthday", "bulk", "star-note", "collection"],
  },
  {
    id: "birthday",
    title: "Birthday Serial Number Checker",
    description:
      "Check whether a banknote serial contains a valid calendar date, including leap-year dates.",
    href: "/birthday-serial-number-checker/",
    category: "Serial Tools",
    related: ["fancy", "bulk", "collection"],
  },
  {
    id: "bulk",
    title: "Bulk Serial Number Checker",
    description:
      "Analyze multiple serial numbers together and export filtered results.",
    href: "/bulk-serial-number-checker/",
    category: "Serial Tools",
    related: ["fancy", "birthday", "collection"],
  },
  {
    id: "duplicate-star",
    title: "Duplicate Star Note Checker",
    description:
      "Compare star-note identifiers and review possible duplicate serial entries.",
    href: "/duplicate-star-note-checker/",
    category: "Serial Tools",
    related: ["star-note", "fancy", "collection"],
  },
  {
    id: "star-note",
    title: "Star Note Lookup",
    description:
      "Review replacement-note identifiers and available US star-note production references.",
    href: "/star-note-lookup/",
    category: "US Banknotes",
    related: ["duplicate-star", "fancy", "rare-dollar", "print-run"],
  },
  {
    id: "one-dollar",
    title: "$1 Bill Lookup",
    description:
      "Identify one-dollar note series, seals and districts, then explore relevant references.",
    href: "/one-dollar-bill-lookup/",
    category: "US Banknotes",
    related: ["silver-certificate", "rare-dollar", "fancy", "star-note"],
  },
  {
    id: "two-dollar",
    title: "$2 Bill Lookup",
    description:
      "Research two-dollar bill series, serial patterns and available production information.",
    href: "/two-dollar-bill-lookup/",
    category: "US Banknotes",
    related: ["1976-two-dollar", "fancy", "rare-dollar", "collection"],
  },
  {
    id: "1976-two-dollar",
    title: "1976 $2 Bill Research",
    description:
      "Explore documented Series 1976 two-dollar note features and serial-number patterns.",
    href: "/1976-two-dollar-bill-value/",
    category: "US Banknotes",
    related: ["two-dollar", "fancy", "rare-dollar"],
  },
  {
    id: "rare-dollar",
    title: "Rare Dollar Bill Checker",
    description:
      "Review documented note characteristics and collector-interest indicators without estimating value.",
    href: "/rare-dollar-bill-checker/",
    category: "US Banknotes",
    related: ["one-dollar", "two-dollar", "silver-certificate", "star-note"],
  },
  {
    id: "silver-certificate",
    title: "Silver Certificate Identifier",
    description:
      "Identify US silver certificate designs by denomination, series and visible note features.",
    href: "/silver-certificate-identifier/",
    category: "US Banknotes",
    related: ["one-dollar", "rare-dollar", "star-note"],
  },
  {
    id: "australian",
    title: "Australian Banknote Serial Lookup",
    description:
      "Review Australian banknote serial formats and references published by the Reserve Bank of Australia.",
    href: "/australian-banknote-serial-number-lookup/",
    category: "International Banknotes",
    related: ["uk", "money-lookup", "print-run"],
  },
  {
    id: "uk",
    title: "UK Banknote Serial Lookup",
    description:
      "Explore Bank of England note cyphers, serial patterns and cited official information.",
    href: "/uk-banknote-serial-number-lookup/",
    category: "International Banknotes",
    related: ["australian", "money-lookup", "fancy"],
  },
  {
    id: "money-lookup",
    title: "Money Serial Number Lookup",
    description:
      "Review supported banknote serial formats and identifiers across multiple currencies.",
    href: "/money-serial-number-lookup/",
    category: "International Banknotes",
    related: ["uk", "australian", "fancy", "print-run"],
  },
  {
    id: "print-run",
    title: "Banknote Print Run Lookup",
    description:
      "Explore indexed production records and compare supported serial ranges.",
    href: "/banknote-print-run-lookup/",
    category: "Research Tools",
    related: ["star-note", "australian", "money-lookup"],
  },
  {
    id: "collection",
    title: "Banknote Collection Manager",
    description:
      "Organize banknote records in your browser and export backups for safekeeping.",
    href: "/banknote-collection-manager/",
    category: "Collection",
    related: ["fancy", "bulk", "duplicate-star", "one-dollar"],
  },
];

export function getTool(id: ToolId): ToolDefinition {
  const tool = toolRegistry.find((entry) => entry.id === id);
  if (!tool) throw new Error(`Unknown tool registry id: ${id}`);
  return tool;
}

export function getRelatedTools(id: ToolId): ToolDefinition[] {
  return getTool(id).related.map(getTool);
}
