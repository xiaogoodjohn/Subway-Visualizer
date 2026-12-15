interface SortableLine {
  id: number;
  code: string;
}

interface LineSortKey {
  group: number;
  prefix: string;
  num: number;
  id: number;
}

function getLineSortKey(line: SortableLine): LineSortKey {
  const numericMatch = /^line(\d+)$/i.exec(line.code);
  if (numericMatch) {
    return {
      group: 0,
      prefix: '',
      num: Number(numericMatch[1]),
      id: line.id,
    };
  }

  const alphaNumMatch = /^line([A-Za-z]+)(\d+)$/i.exec(line.code);
  if (alphaNumMatch) {
    return {
      group: 2,
      prefix: alphaNumMatch[1].toUpperCase(),
      num: Number(alphaNumMatch[2]),
      id: line.id,
    };
  }

  return {
    group: 1,
    prefix: '',
    num: 0,
    id: line.id,
  };
}

export function compareLinesByDisplayOrder(a: SortableLine, b: SortableLine): number {
  const ka = getLineSortKey(a);
  const kb = getLineSortKey(b);
  if (ka.group !== kb.group) return ka.group - kb.group;
  if (ka.prefix !== kb.prefix) return ka.prefix.localeCompare(kb.prefix);
  if (ka.num !== kb.num) return ka.num - kb.num;
  return ka.id - kb.id;
}
