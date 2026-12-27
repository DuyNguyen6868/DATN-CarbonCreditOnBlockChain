"use client";
import { fmt, Badge } from "./ui";

/**
 * Dải sê-ri — yếu tố nhận diện của Carbon Registry.
 * Biểu diễn toàn bộ dãy sê-ri của một lô NFT theo đúng quy ước màu:
 * - xanh lá (solid): đang lưu hành (Held)
 * - xanh dương (sọc chéo): trong pool (CarbonPool)
 * - đỏ (sọc ngược): đã hủy vĩnh viễn (Retired)
 */
export default function SerialStrip({ blocks, serial = null, title = "Dải sê-ri của lô", showLegend = true }) {
  if (!blocks?.length) return null;

  const sorted = [...blocks].sort((a, b) => Number(a.unit_block_start) - Number(b.unit_block_start));
  const lo = Math.min(...sorted.map((b) => Number(b.unit_block_start)));
  const hi = Math.max(...sorted.map((b) => Number(b.unit_block_end)));
  const span = Math.max(1, hi - lo + 1);

  const hasSerial = serial !== null && serial !== undefined && serial !== "" && !Number.isNaN(Number(serial));
  const serialNum = hasSerial ? Number(serial) : null;
  const pinPct = hasSerial ? Math.min(100, Math.max(0, ((serialNum - lo + 0.5) / span) * 100)) : 0;

  const kindOf = (b) => {
    if (b.unit_status === "Retired") return "retired";
    if (b.in_pool) return "pool";
    return "held";
  };

  const labelOf = (b) => {
    if (b.unit_status === "Retired") return "Đã hủy";
    if (b.in_pool) return "Trong pool";
    return "Đang lưu hành";
  };

  return (
    <div className="serial-strip">
      {title && (
        <div className="serial-strip-head">
          <span className="serial-strip-title">{title}</span>
          <span className="xs muted mono">
            {fmt(lo)}–{fmt(hi)} ({fmt(span)} tCO₂e)
          </span>
        </div>
      )}

      <div className="serial-bar" role="img" aria-label={`Dải sê-ri từ ${fmt(lo)} đến ${fmt(hi)}`}>
        <div className="serial-bar-inner">
          {sorted.map((b) => {
            const start = Number(b.unit_block_start);
            const count = Number(b.unit_count);
            const left = ((start - lo) / span) * 100;
            const width = (count / span) * 100;
            const kind = kindOf(b);
            return (
              <span
                key={b.id ?? `${start}-${b.unit_block_end}`}
                className={`serial-blk ${kind}`}
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`${fmt(start)}–${fmt(b.unit_block_end)}: ${labelOf(b)} (${fmt(count)} tCO₂e)`}
              />
            );
          })}
        </div>
        {hasSerial && (
          <span
            className="serial-pin"
            style={{ left: `${pinPct}%` }}
            title={`Vị trí sê-ri ${fmt(serialNum)}`}
          />
        )}
      </div>

      <div className="serial-scale">
        <span>{fmt(lo)}</span>
        <span>{fmt(hi)}</span>
      </div>

      {showLegend && (
        <div className="serial-legend">
          {sorted.map((b) => {
            const kind = kindOf(b);
            const badgeStatus = kind === "retired" ? "Retired" : kind === "pool" ? "Pool" : "Held";
            return (
              <span key={b.id ?? `${b.unit_block_start}-${b.unit_block_end}`} className="serial-legend-item">
                <span className={`serial-swatch ${kind}`} aria-hidden="true" />
                <Badge status={badgeStatus} code={false} />
                <span className="mono muted">
                  {fmt(b.unit_block_start)}–{fmt(b.unit_block_end)}
                </span>
              </span>
            );
          })}
          {hasSerial && (
            <span className="serial-pin-key">
              <i aria-hidden="true" />
              Sê-ri {fmt(serialNum)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
