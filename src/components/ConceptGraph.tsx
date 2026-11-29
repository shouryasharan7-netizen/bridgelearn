import { Network, XCircle } from 'lucide-react';
import type { ConceptEdge, ConceptNode } from '../types/bridgelearn';

interface ConceptGraphProps {
  concepts: ConceptNode[];
  edges: ConceptEdge[];
  selectedConceptId: string | null;
  onSelectConcept: (concept: ConceptNode | null) => void;
}

export function ConceptGraph({
  concepts,
  edges,
  selectedConceptId,
  onSelectConcept,
}: ConceptGraphProps) {
  const width = 560;
  const height = 220;

  const positions = concepts.map((_, idx) => {
    const count = Math.max(1, concepts.length);
    const x =
      count === 1
        ? width / 2
        : 75 + (idx * (width - 150)) / Math.max(1, count - 1);
    const y = idx % 2 === 0 ? 72 : 148;
    return { x, y };
  });

  const posById = new Map<string, { x: number; y: number }>();
  concepts.forEach((c, idx) => posById.set(c.id, positions[idx]));

  const selected = concepts.find((c) => c.id === selectedConceptId) ?? null;

  return (
    <section
      aria-label="Interactive Concept Map"
      className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="font-editorial text-xl font-bold text-slate-900">
            Concept Dependency Map
          </h3>
        </div>
        {selected && (
          <button
            type="button"
            onClick={() => onSelectConcept(null)}
            className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear focus</span>
          </button>
        )}
      </div>

      <p className="mt-1 text-xs text-slate-600">
        Select any concept node to highlight matching sentences and inspect prerequisites.
      </p>

      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-teal-50/40 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-48 w-full min-w-[440px]"
          role="img"
          aria-label="Concept prerequisite graph"
        >
          <defs>
            <marker
              id="arrow-teal"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
            </marker>
          </defs>

          {edges.map((edge, idx) => {
            const from = posById.get(edge.from);
            const to = posById.get(edge.to);
            if (!from || !to) return null;
            const midX = (from.x + to.x) / 2;
            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={`M ${from.x} ${from.y} Q ${midX} ${(from.y + to.y) / 2 - 22} ${to.x} ${to.y}`}
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="2"
                  strokeDasharray={edge.relation === 'builds toward' ? '4 3' : undefined}
                  markerEnd="url(#arrow-teal)"
                  opacity={0.75}
                />
              </g>
            );
          })}

          {concepts.map((concept, idx) => {
            const pos = positions[idx];
            const active = concept.id === selectedConceptId;
            const radius = concept.importance === 3 ? 26 : 22;
            const shortLabel =
              concept.label.length > 16
                ? `${concept.label.slice(0, 14)}…`
                : concept.label;

            return (
              <g
                key={concept.id}
                onClick={() => onSelectConcept(active ? null : concept)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Focus concept ${concept.label}`}
                aria-pressed={active}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectConcept(active ? null : concept);
                  }
                }}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={radius}
                  fill={active ? '#0F766E' : '#FFFFFF'}
                  stroke={active ? '#134E4A' : '#0D9488'}
                  strokeWidth={active ? 3 : 2}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={active ? '#FFFFFF' : '#0F172A'}
                >
                  {idx + 1}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + radius + 16}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#0F172A"
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-sm">
          <div className="font-bold text-teal-950">{selected.label}</div>
          <p className="mt-1 text-slate-700">{selected.summary}</p>
        </div>
      )}
    </section>
  );
}
