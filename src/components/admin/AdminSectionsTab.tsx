import { ArrowDown, ArrowUp, Layers } from "lucide-react";
import { SECTION_METADATA, type SectionKey, type SiteConfig } from "../../types/siteConfig";

interface AdminSectionsTabProps {
  draft: SiteConfig;
  onChange: (next: SiteConfig) => void;
}

export function AdminSectionsTab({ draft, onChange }: AdminSectionsTabProps) {
  const { order, enabled } = draft.sections;

  const toggleSection = (key: SectionKey) => {
    const nextEnabled = !enabled[key];
    onChange({
      ...draft,
      sections: {
        ...draft.sections,
        enabled: { ...enabled, [key]: nextEnabled },
      },
      ...(key === "juttAi"
        ? { juttAi: { ...draft.juttAi, enabled: nextEnabled } }
        : {}),
    });
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const nextOrder = [...order];
    const [item] = nextOrder.splice(index, 1);
    nextOrder.splice(target, 0, item);
    onChange({
      ...draft,
      sections: {
        ...draft.sections,
        order: nextOrder,
      },
    });
  };

  return (
    <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#C9A434]" />
          <h2 className="font-serif text-lg font-semibold text-[#0D0D0D]">
            Storefront Sections &amp; Layout Order
          </h2>
        </div>
        <span className="text-xs text-neutral-500">
          {order.filter((k) => enabled[k]).length}/{order.length} visible
        </span>
      </div>

      <div className="divide-y divide-neutral-100">
        {order.map((key, index) => {
          const meta = SECTION_METADATA[key];
          const isFixed = key === "footer" || key === "juttAi";
          const isOn = enabled[key];

          return (
            <div
              key={key}
              className={`px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isOn ? "bg-white" : "bg-neutral-50/80"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-neutral-400 w-5">{index + 1}.</span>
                  <p className="text-sm font-semibold text-[#0D0D0D]">{meta.label}</p>
                  {isFixed && (
                    <span className="text-[11px] text-neutral-500 border border-neutral-200 px-1.5 py-0.5 rounded">
                      fixed slot
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5 pl-7">{meta.description}</p>
              </div>

              <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0 || isFixed}
                  aria-label={`Move ${meta.label} up`}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-35 transition-colors"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === order.length - 1 || isFixed}
                  aria-label={`Move ${meta.label} down`}
                  className="p-2 rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-100 disabled:opacity-35 transition-colors"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => toggleSection(key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold min-w-[72px] transition-colors ${
                    isOn
                      ? "bg-[#1F9D55] text-white hover:bg-[#198246]"
                      : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                  }`}
                >
                  {isOn ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
