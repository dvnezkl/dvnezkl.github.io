// Line symbols for projects (40 × 40, currentColor). A project picks one with `symbol:` in its Markdown file.
export const SYMBOLS = {
  rack: '<rect x="9" y="5" width="22" height="30" rx="2"/><path d="M9 15h22M9 25h22M14 10h7M14 20h7M14 30h7M26 10v.1M26 20v.1M26 30v.1"/>',
  hydro: '<path d="M3 9h13v7H3zM24 28h13v7H24zM16 14l1.500 3M22.500 25.500 25 29"/><circle cx="20" cy="21" r="5"/><path d="M17.500 21h5M20 18.500v5"/>',
  line: '<path d="M2 12h36M7 12v24M33 12v24M3 18h8M29 18h8M22 6l-5 10h6l-4 11"/>',
  biogas: '<path d="M6 34V22a14 12 0 0 1 28 0v12zM20 17c4 4 5 6 5 8a5 5 0 0 1-10 0c0-2 1-4 5-8z"/>',
  machine: '<circle cx="20" cy="20" r="15"/><path d="M11 20c3-9 6-9 9 0s6 9 9 0"/>',
  turbine: '<path d="M4 15l12-7v24L4 25zM16 20h6"/><circle cx="29" cy="20" r="7"/><path d="M25 20c1.300-4 2.700-4 4 0s2.700 4 4 0"/>',
  solar: '<path d="M8 17h20l6 16H2zM5 25h26M18 17v16"/><circle cx="31" cy="8" r="4"/>',
  engine: '<path d="M10 4v15M30 4v15M10 9h20M10 14h20M20 14v10"/><circle cx="20" cy="30" r="6"/>',
  scan: '<path d="M5 12V5h7M28 5h7v7M35 28v7h-7M12 35H5v-7M12 14h16M12 20h16M12 26h10"/>',
  agents: '<circle cx="20" cy="8" r="4"/><circle cx="8" cy="30" r="4"/><circle cx="32" cy="30" r="4"/><path d="M18 12l-8 14M22 12l8 14M12 30h16"/>',
  speaker: '<path d="M6 15h7l9-8v26l-9-8H6zM27 14a9 9 0 0 1 0 12M31 9a16 16 0 0 1 0 22"/>',
} as const;
export type SymbolName = keyof typeof SYMBOLS;
export const SYMBOL_NAMES = Object.keys(SYMBOLS) as [SymbolName, ...SymbolName[]];
