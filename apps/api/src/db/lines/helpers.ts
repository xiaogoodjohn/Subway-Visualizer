import { type LineDataInput } from '@subway/shared';

export interface SeedCity {
  code: string;
  name: string;
  logoUrl: string | null;
  sortOrder: number;
}

export interface SeedMilestone {
  eventDate: string;
  title: string;
  description?: string;
  targetType: 'station' | 'segment' | 'facility' | 'depot' | 'line';
  targetId?: string;
  sourceUrl?: string;
}

export interface SeedLine {
  cityCode: string;
  code: string;
  name: string;
  lineColor: string;
  logoUrl?: string | null;
  backgroundUrl: string | null;
  published: boolean;
  data: LineDataInput;
  milestones: SeedMilestone[];
}

export function baiduArticle(title: string, id: number): string {
  return `https://baike.baidu.com/item/${encodeURIComponent(title)}/${id}`;
}

export function wikipediaArticle(title: string): string {
  return `https://zh.wikipedia.org/wiki/${encodeURIComponent(title)}`;
}

export function buildDoubleSegments(
  pairs: Array<[string, string, string, number?]>,
): NonNullable<LineDataInput['segments']> {
  const result: NonNullable<LineDataInput['segments']> = [];
  for (const [source, target, status, progress] of pairs) {
    result.push(
      {
        id: `seg_${source}_${target}_up`,
        source,
        target,
        direction: 'up',
        trackType: 'double',
        status,
        progress,
      },
      {
        id: `seg_${source}_${target}_down`,
        source,
        target,
        direction: 'down',
        trackType: 'double',
        status,
        progress,
      },
    );
  }
  return result;
}
