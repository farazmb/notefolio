export type SerialPatternId =
  | "solid"
  | "radar"
  | "repeater"
  | "super-repeater"
  | "ascending"
  | "descending"
  | "binary"
  | "two-digit"
  | "low"
  | "high"
  | "birthday";

function isValidDate(year: number, month: number, day: number): boolean {
  if (year < 1800 || year > 2099 || month < 1 || month > 12 || day < 1) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isBirthday(digits: string): boolean {
  if (digits.length !== 8) return false;

  const dates = [
    [Number(digits.slice(4, 8)), Number(digits.slice(0, 2)), Number(digits.slice(2, 4))],
    [Number(digits.slice(4, 8)), Number(digits.slice(2, 4)), Number(digits.slice(0, 2))],
    [Number(digits.slice(0, 4)), Number(digits.slice(4, 6)), Number(digits.slice(6, 8))],
  ];

  return dates.some(([year, month, day]) => isValidDate(year, month, day));
}

function repeatedBlockLength(digits: string): number {
  for (let length = 2; length <= digits.length / 2; length += 1) {
    if (
      digits.length % length === 0 &&
      digits.slice(0, length).repeat(digits.length / length) === digits
    ) {
      return length;
    }
  }
  return 0;
}

function isLadder(digits: string, direction: 1 | -1): boolean {
  return [...digits].slice(1).every((digit, index) => {
    const previous = Number(digits[index]);
    const current = Number(digit);
    return (previous + direction + 10) % 10 === current;
  });
}

export function analyzeSerialPatterns(digits: string): SerialPatternId[] {
  if (!/^\d{4,12}$/.test(digits)) return [];

  const patterns: SerialPatternId[] = [];
  const uniqueDigits = new Set(digits);
  const numericValue = Number(digits);

  if (uniqueDigits.size === 1) {
    patterns.push("solid");
  } else {
    if (digits === [...digits].reverse().join("")) patterns.push("radar");

    const repeatedLength = repeatedBlockLength(digits);
    if (repeatedLength > 0) {
      patterns.push("repeater");
      if (repeatedLength === 2) patterns.push("super-repeater");
    }

    if (uniqueDigits.size === 2) {
      patterns.push("two-digit");
      if (uniqueDigits.has("0") && uniqueDigits.has("1")) {
        patterns.push("binary");
      }
    }
  }

  if (isLadder(digits, 1)) patterns.push("ascending");
  if (isLadder(digits, -1)) patterns.push("descending");
  if (numericValue > 0 && numericValue <= 100) patterns.push("low");

  const maximum = 10 ** digits.length - 1;
  if (numericValue >= maximum - 99) patterns.push("high");
  if (isBirthday(digits)) patterns.push("birthday");

  return patterns;
}
