import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import type { ContentBlock } from '../types/content';

interface ContentBlocksProps {
  blocks: ContentBlock[];
}

export function ContentBlocks({ blocks }: ContentBlocksProps) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'paragraph':
            return (
              <p key={index} className="text-sm leading-relaxed text-stone-700">
                {block.text}
              </p>
            );

          case 'list':
            return (
              <ul
                key={index}
                className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            );

          case 'sentence':
            return (
              <div
                key={index}
                className="rounded-lg border border-stone-200 border-l-4 border-l-indigo-400 bg-indigo-50/25 px-4 py-3 space-y-1"
              >
                <p className="text-base font-medium text-stone-900">{block.german}</p>
                {block.translation && (
                  <p className="text-sm text-stone-600">{block.translation}</p>
                )}
                {block.note && (
                  <p className="text-xs text-stone-500">{block.note}</p>
                )}
              </div>
            );

          case 'callout': {
            const toneStyles =
              block.tone === 'warning'
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : block.tone === 'tip'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-stone-300 bg-stone-100 text-stone-900';

            const Icon =
              block.tone === 'warning'
                ? AlertTriangle
                : block.tone === 'tip'
                  ? Lightbulb
                  : Info;

            return (
              <div
                key={index}
                className={`flex gap-3 rounded-md border px-4 py-3 text-sm ${toneStyles}`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  {block.title && <p className="font-semibold">{block.title}</p>}
                  <p className="leading-relaxed">{block.text}</p>
                </div>
              </div>
            );
          }

          case 'table':
            return (
              <div key={index} className="overflow-x-auto rounded-md border border-stone-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-stone-100 text-xs font-semibold text-stone-700">
                    <tr>
                      {block.headers.map((header, headerIndex) => (
                        <th key={headerIndex} className="border-b border-stone-200 px-3 py-2">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 bg-white text-stone-700">
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
