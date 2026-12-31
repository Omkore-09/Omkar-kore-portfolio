/** A small laptop keyboard: where each key sits and what its physical key is called. */

export interface Key {
  code: string;
  label: string;
  /** Centre and width, in key units. The board is 15 units wide and 5 rows deep. */
  x: number;
  row: number;
  width: number;
}

type Entry = [code: string, label: string, width?: number];

const letters = (row: string): Entry[] => [...row].map((letter) => [`Key${letter}`, letter]);

const ROWS: Entry[][] = [
  [
    ["Backquote", "`"],
    ...[..."1234567890"].map((digit): Entry => [`Digit${digit}`, digit]),
    ["Minus", "-"],
    ["Equal", "="],
    ["Backspace", "", 2],
  ],
  [["Tab", "", 1.5], ...letters("QWERTYUIOP"), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
  [["CapsLock", "", 1.75], ...letters("ASDFGHJKL"), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "", 2.25]],
  [
    ["ShiftLeft", "", 2.25],
    ...letters("ZXCVBNM"),
    ["Comma", ","],
    ["Period", "."],
    ["Slash", "/"],
    ["ShiftRight", "", 2.75],
  ],
  [
    ["ControlLeft", ""],
    ["Fn", ""],
    ["AltLeft", ""],
    ["MetaLeft", "", 1.25],
    ["Space", "", 5.75],
    ["MetaRight", "", 1.25],
    ["AltRight", ""],
    ["ArrowLeft", "‹", 0.9167],
    ["ArrowDown", "⌄", 0.9167],
    ["ArrowRight", "›", 0.9166],
  ],
];

export const BOARD_WIDTH = 15;
export const BOARD_ROWS = ROWS.length;

export const KEYS: Key[] = ROWS.flatMap((entries, row) => {
  let left = 0;
  return entries.map(([code, label, width = 1]) => {
    const key = { code, label, row, width, x: left + width / 2 };
    left += width;
    return key;
  });
});
