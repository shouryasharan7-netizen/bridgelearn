import { describe, expect, it } from 'vitest';
import {
  buildStudySchedule,
  parseSyllabusText,
  rebalanceSchedule,
} from './syllabusPlanner';
import type { StudyBlock } from '../types/bridgelearn';

const REF_DATE = new Date('2026-11-29T09:00:00');

describe('syllabusPlanner', () => {
  it('parses messy syllabus lines with dates, courses, and effort hints', () => {
    const raw = `
      BIO 101 | Cellular Respiration Lab Report | due 2026-12-02 | 60m | hard
      CS 201 - Recursion & Big-O Problem Set - due 12/04 - 45 min
      CLIMATE 110 Reading: Carbon Cycle Reflection
    `;

    const tasks = parseSyllabusText(raw, REF_DATE);
    expect(tasks).toHaveLength(3);
    expect(tasks[0]).toMatchObject({
      course: 'BIO 101',
      title: 'Cellular Respiration Lab Report',
      dueDate: '2026-12-02',
      estimatedMinutes: 60,
      difficulty: 3,
    });
    expect(tasks[1].dueDate).toBe('2026-12-04');
    expect(tasks[1].estimatedMinutes).toBe(45);
    expect(tasks[2].dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(tasks[2].estimatedMinutes).toBeGreaterThanOrEqual(15);
  });

  it('splits tasks into 15-minute micro-blocks and detects burnout overload days', () => {
    const tasks = parseSyllabusText(
      `BIO 101 | Cellular Respiration Exam Prep | due 2026-11-30 | 120m | hard`,
      REF_DATE
    );
    const schedule = buildStudySchedule(tasks, 45, REF_DATE);

    expect(schedule.blocks.length).toBe(8);
    expect(schedule.blocks.every((b) => b.durationMinutes <= 15)).toBe(true);
    expect(schedule.overloadDaysCount).toBeGreaterThanOrEqual(1);
    expect(schedule.dayLoads.some((d) => d.burnoutLevel === 'overload')).toBe(true);
  });

  it('rebalances missed past-due blocks onto light future days without touching completed blocks', () => {
    const initialBlocks: StudyBlock[] = [
      {
        id: 'b1',
        taskId: 't1',
        title: 'Glycolysis Intro (1/3)',
        course: 'BIO 101',
        scheduledDate: '2026-11-27',
        dueDate: '2026-12-03',
        durationMinutes: 15,
        completed: true,
      },
      {
        id: 'b2',
        taskId: 't1',
        title: 'Mitochondria Stage (2/3)',
        course: 'BIO 101',
        scheduledDate: '2026-11-28',
        dueDate: '2026-12-03',
        durationMinutes: 15,
        completed: false,
      },
      {
        id: 'b3',
        taskId: 't1',
        title: 'ATP Synthesis Check (3/3)',
        course: 'BIO 101',
        scheduledDate: '2026-11-28',
        dueDate: '2026-12-03',
        durationMinutes: 15,
        completed: false,
      },
    ];

    const result = rebalanceSchedule(initialBlocks, 30, REF_DATE);
    expect(result.movedCount).toBe(2);
    expect(result.overflowMinutes).toBe(0);

    const b1 = result.blocks.find((b) => b.id === 'b1');
    const b2 = result.blocks.find((b) => b.id === 'b2');
    const b3 = result.blocks.find((b) => b.id === 'b3');
    expect(b1?.scheduledDate).toBe('2026-11-27');
    expect(b2?.scheduledDate).toBe('2026-11-29');
    expect(b3?.scheduledDate).toBe('2026-11-29');
  });

  it('reports overflow minutes honestly when remaining capacity is insufficient', () => {
    const overloaded: StudyBlock[] = Array.from({ length: 6 }, (_, i) => ({
      id: `ov-${i}`,
      taskId: 't-ov',
      title: `Dense Block ${i + 1}`,
      course: 'MATH 150',
      scheduledDate: '2026-11-28',
      dueDate: '2026-11-29',
      durationMinutes: 15,
      completed: false,
    }));

    const result = rebalanceSchedule(overloaded, 30, REF_DATE);
    expect(result.blocks).toHaveLength(6);
    expect(result.overflowMinutes).toBe(60);
  });
});
