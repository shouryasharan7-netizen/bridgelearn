import type {
  DayLoad,
  ScheduleSummary,
  StudyBlock,
  SyllabusTask,
} from '../types/bridgelearn';

const PACK_LINKS: Array<{ keywords: RegExp; packId: string }> = [
  { keywords: /respiration|glycolysis|atp|mitochondria|bio/i, packId: 'bio-respiration' },
  { keywords: /recursion|big-o|algorithm|call stack|cs/i, packId: 'cs-recursion' },
  { keywords: /chain rule|derivative|calculus|math/i, packId: 'calc-chain-rule' },
  { keywords: /carbon|climate|albedo|photosynthesis/i, packId: 'climate-carbon' },
];

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, offset: number): Date {
  const next = new Date(base.getTime());
  next.setDate(next.getDate() + offset);
  return next;
}

function parseDateToken(raw: string, referenceDate: Date): string | null {
  const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];

  const slashMatch = raw.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const day = Number(slashMatch[2]);
    let year = slashMatch[3] ? Number(slashMatch[3]) : referenceDate.getFullYear();
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  return null;
}

function parseMinutes(raw: string): number {
  const hourMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/i);
  if (hourMatch) {
    return Math.max(15, Math.round(Number(hourMatch[1]) * 60));
  }
  const minMatch = raw.match(/(\d+)\s*(?:m|min|mins|minute|minutes)\b/i);
  if (minMatch) {
    return Math.max(15, Number(minMatch[1]));
  }
  return 30;
}

function inferDifficulty(raw: string, minutes: number): 1 | 2 | 3 {
  if (/\b(hard|exam|midterm|final|lab|project)\b/i.test(raw) || minutes >= 60) {
    return 3;
  }
  if (/\b(medium|problem set|quiz|essay)\b/i.test(raw) || minutes >= 35) {
    return 2;
  }
  return 1;
}

function inferLinkedPack(raw: string): string | undefined {
  return PACK_LINKS.find((entry) => entry.keywords.test(raw))?.packId;
}

export function parseSyllabusText(
  raw: string,
  referenceDate: Date = new Date()
): SyllabusTask[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, index) => {
    const courseMatch = line.match(/^([A-Z]{2,8}\s*\d{2,4})\b/);
    const course = courseMatch ? courseMatch[1].replace(/\s+/, ' ') : 'GENERAL';

    const parsedDate = parseDateToken(line, referenceDate);
    const dueDate =
      parsedDate ?? formatIsoDate(addDays(referenceDate, 2 + (index % 5)));

    const estimatedMinutes = parseMinutes(line);
    const difficulty = inferDifficulty(line, estimatedMinutes);

    let title = line;
    if (courseMatch) {
      title = title.slice(courseMatch[0].length).trim();
    }
    title = title
      .replace(/\bdue\s+(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/gi, '')
      .replace(/\b\d+(?:\.\d+)?\s*(?:h|hr|hrs|hour|hours|m|min|mins|minute|minutes)\b/gi, '')
      .replace(/\b(hard|medium|easy)\b/gi, '')
      .replace(/^[\s|\-:]+|[\s|\-:]+$/g, '')
      .replace(/\s*[|\-]\s*[|\-]\s*/g, ' ')
      .replace(/\s*\|\s*$/g, '')
      .trim();

    if (!title) {
      title = `Study Task ${index + 1}`;
    }

    return {
      id: `task-${index + 1}`,
      title,
      course,
      dueDate,
      estimatedMinutes,
      difficulty,
      linkedPackId: inferLinkedPack(line),
    };
  });
}

function computeDayLoads(
  blocks: StudyBlock[],
  dailyBudgetMinutes: number,
  startDate: Date,
  windowDays: number
): DayLoad[] {
  const loads: DayLoad[] = [];
  for (let i = 0; i < windowDays; i++) {
    const dateStr = formatIsoDate(addDays(startDate, i));
    const dayBlocks = blocks.filter((b) => b.scheduledDate === dateStr);
    const totalMinutes = dayBlocks.reduce((acc, b) => acc + b.durationMinutes, 0);
    const completedMinutes = dayBlocks
      .filter((b) => b.completed)
      .reduce((acc, b) => acc + b.durationMinutes, 0);

    const burnoutLevel =
      totalMinutes > dailyBudgetMinutes
        ? 'overload'
        : totalMinutes >= Math.round(dailyBudgetMinutes * 0.75)
          ? 'busy'
          : 'calm';

    loads.push({
      date: dateStr,
      totalMinutes,
      completedMinutes,
      capacityMinutes: dailyBudgetMinutes,
      burnoutLevel,
    });
  }
  return loads;
}

export function buildStudySchedule(
  tasks: SyllabusTask[],
  dailyBudgetMinutes: number,
  startDate: Date = new Date()
): ScheduleSummary {
  const safeBudget = Math.max(15, dailyBudgetMinutes);
  const startIso = formatIsoDate(startDate);
  const blocks: StudyBlock[] = [];

  const sortedTasks = [...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const dailyUsage = new Map<string, number>();

  for (const task of sortedTasks) {
    const count = Math.max(1, Math.ceil(task.estimatedMinutes / 15));
    const candidateDates: string[] = [];
    for (let offset = 0; offset < 14; offset++) {
      const d = formatIsoDate(addDays(startDate, offset));
      if (d <= task.dueDate) {
        candidateDates.push(d);
      }
    }
    if (candidateDates.length === 0) {
      candidateDates.push(startIso);
    }

    let remaining = task.estimatedMinutes;
    for (let i = 0; i < count; i++) {
      const duration = Math.min(15, remaining);
      remaining -= duration;

      // Prefer the lightest available day before dueDate that fits under safeBudget
      let chosenDate = candidateDates[candidateDates.length - 1];
      let bestLoad = Number.POSITIVE_INFINITY;
      for (const date of candidateDates) {
        const current = dailyUsage.get(date) ?? 0;
        if (current + duration <= safeBudget && current < bestLoad) {
          bestLoad = current;
          chosenDate = date;
        }
      }

      if (bestLoad === Number.POSITIVE_INFINITY) {
        // Every day up to dueDate is full; spread onto least-loaded candidate day
        for (const date of candidateDates) {
          const current = dailyUsage.get(date) ?? 0;
          if (current < bestLoad) {
            bestLoad = current;
            chosenDate = date;
          }
        }
      }

      dailyUsage.set(chosenDate, (dailyUsage.get(chosenDate) ?? 0) + duration);
      blocks.push({
        id: `${task.id}-b${i + 1}`,
        taskId: task.id,
        title: count > 1 ? `${task.title} (${i + 1}/${count})` : task.title,
        course: task.course,
        scheduledDate: chosenDate,
        dueDate: task.dueDate,
        durationMinutes: duration,
        completed: false,
        linkedPackId: task.linkedPackId,
      });
    }
  }

  const dayLoads = computeDayLoads(blocks, safeBudget, startDate, 10);
  const overloadDaysCount = dayLoads.filter((d) => d.burnoutLevel === 'overload').length;
  const totalMinutes = blocks.reduce((acc, b) => acc + b.durationMinutes, 0);

  return {
    blocks,
    dayLoads,
    overloadDaysCount,
    totalMinutes,
  };
}

export function rebalanceSchedule(
  blocks: StudyBlock[],
  dailyBudgetMinutes: number,
  fromDate: Date = new Date()
): { blocks: StudyBlock[]; overflowMinutes: number; movedCount: number } {
  const safeBudget = Math.max(15, dailyBudgetMinutes);
  const todayIso = formatIsoDate(fromDate);
  const dailyUsage = new Map<string, number>();

  const fixedBlocks: StudyBlock[] = [];
  const toSchedule: StudyBlock[] = [];

  for (const block of blocks) {
    if (block.completed) {
      fixedBlocks.push(block);
      dailyUsage.set(
        block.scheduledDate,
        (dailyUsage.get(block.scheduledDate) ?? 0) + block.durationMinutes
      );
      continue;
    }

    const currentDayLoad = dailyUsage.get(block.scheduledDate) ?? 0;
    const isPastDue = block.scheduledDate < todayIso;
    const isOverloaded = currentDayLoad + block.durationMinutes > safeBudget;

    if (!isPastDue && !isOverloaded) {
      fixedBlocks.push(block);
      dailyUsage.set(block.scheduledDate, currentDayLoad + block.durationMinutes);
    } else {
      toSchedule.push(block);
    }
  }

  toSchedule.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  let movedCount = 0;
  let overflowMinutes = 0;
  const rescheduled: StudyBlock[] = [];

  for (const block of toSchedule) {
    let assignedDate: string | null = null;
    for (let offset = 0; offset < 14; offset++) {
      const candidate = formatIsoDate(addDays(fromDate, offset));
      if (candidate > block.dueDate && offset > 0) break;
      const used = dailyUsage.get(candidate) ?? 0;
      if (used + block.durationMinutes <= safeBudget) {
        assignedDate = candidate;
        break;
      }
    }

    if (!assignedDate) {
      overflowMinutes += block.durationMinutes;
      assignedDate = block.dueDate >= todayIso ? block.dueDate : todayIso;
    }

    if (assignedDate !== block.scheduledDate) {
      movedCount++;
    }
    dailyUsage.set(
      assignedDate,
      (dailyUsage.get(assignedDate) ?? 0) + block.durationMinutes
    );
    rescheduled.push({
      ...block,
      scheduledDate: assignedDate,
    });
  }

  return {
    blocks: [...fixedBlocks, ...rescheduled].sort((a, b) =>
      a.scheduledDate.localeCompare(b.scheduledDate)
    ),
    overflowMinutes,
    movedCount,
  };
}

export function summarizeSchedule(
  blocks: StudyBlock[],
  dailyBudgetMinutes: number,
  startDate: Date = new Date()
): ScheduleSummary {
  const safeBudget = Math.max(15, dailyBudgetMinutes);
  const dayLoads = computeDayLoads(blocks, safeBudget, startDate, 10);
  return {
    blocks,
    dayLoads,
    overloadDaysCount: dayLoads.filter((d) => d.burnoutLevel === 'overload').length,
    totalMinutes: blocks.reduce((acc, b) => acc + b.durationMinutes, 0),
  };
}
