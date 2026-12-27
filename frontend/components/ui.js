"use client";
import { Fragment, useEffect, useState } from "react";
import { txUrl, addressUrl } from "@/lib/chain";

/* ======================================================================
 * Thành phần giao diện dùng chung. Mỗi trang ghép từ các khối này để bố cục,
 * màu trạng thái và cách hiển thị địa chỉ, mã băm thống nhất trên toàn hệ thống.
 * ==================================================================== */

/** Tải dữ liệu từ hàm async, trả về {data, error, loading, reload}. */
export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fn()
      .then((data) => alive && setState({ data, error: "", loading: false }))
      .catch((e) => alive && setState({ data: null, error: e.message, loading: false }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  return { ...state, reload: () => setN((x) => x + 1) };
}

export const fmt = (n) => Number(n || 0).toLocaleString("vi-VN");
export const date = (d) => (d ? new Date(d).toLocaleDateString("vi-VN") : "");
export const datetime = (d) => (d ? new Date(d).toLocaleString("vi-VN") : "");
export const sum = (arr, key) => (arr || []).reduce((s, x) => s + Number(x[key] || 0), 0);

/* ---------------------------- Biểu tượng ---------------------------- */
const PATHS = {
  leaf: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6",
  copy: "M8 8h12v12H8zM4 16V4h12",
  check: "M20 6 9 17l-5-5",
  external: "M14 3h7v7M10 14 21 3M19 14v6H4V5h6",
  download: "M12 3v12M6 11l6 6 6-6M4 21h16",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 16v-5M12 8h.01",
  alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01",
  ok: "M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM4.9 4.9l14.2 14.2",
  refresh: "M21 12a9 9 0 0 1-15.4 6.4L3 16M3 12a9 9 0 0 1 15.4-6.4L21 8M21 3v5h-5M3 21v-5h5",
  print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  wallet: "M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v4M20 11v4M20 15v4H5a2 2 0 0 1-2-2V5M16 13h4",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  chevronDown: "m6 9 6 6 6-6",
  menu: "M4 6h16M4 12h16M4 18h16",
  x: "M18 6 6 18M6 6l12 12",
  pause: "M7 5h3v14H7zM14 5h3v14h-3z",
  play: "M7 4l13 8-13 8V4z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  fileText: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z",
  scale: "M12 3v18M5 7h14M5 7l-3 7h6l-3-7zM19 7l-3 7h6l-3-7zM8 21h8",
};
export function Icon({ name, size = 16, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/* ---------------------------- Bố cục ---------------------------- */
/** Tiêu đề trang: dòng nhỏ cho biết trang dành cho ai, tiêu đề, một câu mô tả trang dùng để làm gì. */
export function PageHeader({ eyebrow, title, desc, actions, children }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {desc && <p className="desc">{desc}</p>}
        {children}
      </div>
      {actions && <div className="head-actions">{actions}</div>}
    </div>
  );
}

/** Một mục trong trang: tiêu đề + số phần tử + mô tả ngắn + nội dung. */
export function Section({ title, count, desc, actions, children, style, id }) {
  return (
    <section className="section" style={style} id={id}>
      <div className="section-head">
        <div>
          <h2>
            {title}
            {count !== undefined && count !== null && <span className="count">{count}</span>}
          </h2>
          {desc && <p className="desc">{desc}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/** Ô số liệu: nhãn ở trên, giá trị lớn, đơn vị, dòng giải thích. */
export function Stat({ label, value, unit, hint, tone }) {
  return (
    <div className={`stat ${tone ? `tone-${tone}` : ""}`}>
      <div className="label">{label}</div>
      <div className="value">
        {value}
        {unit && <small>{unit}</small>}
      </div>
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty-box">
      {title && <b>{title}</b>}
      {children}
    </div>
  );
}

export function Notice({ tone = "info", children }) {
  const icon = { ok: "ok", info: "info", warn: "alert", danger: "alert" }[tone] || "info";
  return (
    <div className={`notice tone-${tone}`} role={tone === "danger" ? "alert" : undefined}>
      <Icon name={icon} />
      <div>{children}</div>
    </div>
  );
}

export function Status({ loading, error, onRetry = null }) {
  if (loading)
    return (
      <div className="loading" role="status" aria-live="polite">
        <span className="spin" /> Đang tải dữ liệu…
      </div>
    );
  if (error)
    return (
      <Notice tone="danger">
        <div className="retry-row">
          <span>{error}</span>
          {onRetry && (
            <button type="button" className="ghost sm" onClick={onRetry}>
              <Icon name="refresh" size={14} />
              Thử lại
            </button>
          )}
        </div>
      </Notice>
    );
  return null;
}

/** Hướng dẫn khi trình duyệt chưa cài tiện ích ví MetaMask. */
export function MetaMaskNotice({ compact = false }) {
  return (
    <Notice tone="info">
      <div className={compact ? "" : "stack-sm"}>
        <p className="m-0">
          Trình duyệt hiện chưa có tiện ích ví <b>MetaMask</b>. Các trang công khai (danh sách dự án, chi tiết dự án,
          tra cứu số sê-ri, chứng nhận hủy và các trang chính sách) vẫn dùng bình thường không cần ví. Để đăng nhập,
          đọc dữ liệu trực tiếp từ hợp đồng hoặc ký giao dịch, hãy cài MetaMask từ{" "}
          <a href="https://metamask.io/download" target="_blank" rel="noreferrer">
            metamask.io/download
          </a>{" "}
          rồi tải lại trang.
        </p>
      </div>
    </Notice>
  );
}

/** Ô nhập có nhãn luôn nhìn thấy, dấu * cho trường bắt buộc và dòng gợi ý. */
export function Field({ label, hint, required, wide, hintError = false, children }) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span className="label">
        {label}
        {required && <span className="req">*</span>}
      </span>
      {children}
      {hint && <span className={`hint ${hintError ? "is-error" : ""}`}>{hint}</span>}
    </label>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(([k, label]) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={value === k}
          className={value === k ? "active" : ""}
          onClick={() => onChange(k)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------- Trạng thái ---------------------------- */
// Nhãn tiếng Việt + tông màu cho từng mã trạng thái trong CSDL. Badge luôn in kèm mã gốc
// để người kiểm tra đối chiếu được với dữ liệu (SUBMITTED, APPROVED, MINTED, REJECTED, Held, Retired).
const STATUS = {
  SUBMITTED: ["Chờ VVB thẩm định", "warn"],
  APPROVED: ["Đã duyệt, chờ phát hành", "info"],
  MINTED: ["Đã phát hành", "ok"],
  REJECTED: ["Bị từ chối", "danger"],
  Held: ["Đang lưu hành", "ok"],
  Pool: ["Trong pool", "info"],
  Retired: ["Đã hủy", "danger"],
  Listed: ["Đã niêm yết", "neutral"],
  Validated: ["Đã thẩm định thiết kế", "info"],
  Registered: ["Đã đăng ký", "ok"],
  Completed: ["Hoàn thành", "neutral"],
  Withdrawn: ["Đã rút", "danger"],
  Active: ["Đang hoạt động", "ok"],
  Paused: ["Đang tạm dừng", "danger"],
  ADMIN: ["Cơ quan quản lý", "ok"],
  VERIFIER: ["VVB", "info"],
  PROJECT_OWNER: ["Chủ dự án", "warn"],
  BUYER: ["Doanh nghiệp", "neutral"],
};
export const ROLE_LABEL = {
  ADMIN: "Cơ quan quản lý",
  VERIFIER: "VVB",
  PROJECT_OWNER: "Chủ dự án",
  BUYER: "Doanh nghiệp",
};

/** Nhãn trạng thái: dấu màu + chữ tiếng Việt + mã gốc (ẩn mã nếu code=false). */
export function Badge({ status, code = true, label }) {
  const [text, tone] = STATUS[status] || [status, "neutral"];
  return (
    <span className={`badge tone-${tone}`}>
      <span className="dot" aria-hidden="true" />
      {label || text}
      {code && STATUS[status] && <span className="code">{status === "Pool" ? "Held" : status}</span>}
    </span>
  );
}

/** Tiến trình của yêu cầu cấp: Gửi → VVB duyệt → Phát hành. */
export function RequestSteps({ status }) {
  const order = ["SUBMITTED", "APPROVED", "MINTED"];
  const idx = order.indexOf(status);
  const steps = [
    ["Gửi", "done"],
    ["VVB duyệt", status === "REJECTED" ? "fail" : idx >= 1 ? "done" : "now"],
    ["Phát hành", status === "REJECTED" ? "" : idx >= 2 ? "done" : idx === 1 ? "now" : ""],
  ];
  return (
    <span className="steps">
      {steps.map(([t, cls], i) => (
        <Fragment key={t}>
          {i > 0 && <span className="bar" />}
          <span className={`s ${cls}`}>
            <i aria-hidden="true" />
            {status === "REJECTED" && i === 1 ? "Từ chối" : t}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Thanh tiến độ 0–100%. */
export function Meter({ value, max, tone }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={`meter ${tone ? `tone-${tone}` : ""}`} title={`${pct}%`}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ------------------------- Địa chỉ ví, mã băm ------------------------- */
function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="icon no-print"
      title={done ? "Đã sao chép" : "Sao chép"}
      aria-label="Sao chép"
      onClick={(e) => {
        e.preventDefault();
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        });
      }}
    >
      <Icon name={done ? "check" : "copy"} size={13} />
    </button>
  );
}

const cut = (s, a = 6, b = 4) => (s && s.length > a + b + 1 ? `${s.slice(0, a)}…${s.slice(-b)}` : s);

/** Địa chỉ ví: rút gọn 0x1234…abcd, di chuột xem đủ, nút sao chép, liên kết Etherscan nếu có. */
export function Addr({ value, full = false, label }) {
  if (!value) return <span className="muted">—</span>;
  const url = addressUrl(value);
  const text = full ? value : cut(value);
  return (
    <span className={`addr ${full ? "is-full" : ""}`} title={value}>
      {label && <span className="addr-label">{label}</span>}
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        text
      )}
      <CopyButton text={value} />
    </span>
  );
}

/** Mã băm (tài liệu hoặc giao dịch). tx=true thì liên kết tới trình duyệt khối; full=true hiện đủ không cắt. */
export function Hash({ value, tx, href, n = 10, full = false }) {
  if (!value) return <span className="muted">—</span>;
  const url = href || (tx ? txUrl(value) : null);
  const text = full ? value : cut(value, n, 6);
  return (
    <span className={`addr ${full ? "is-full" : ""}`} title={value}>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        text
      )}
      <CopyButton text={value} />
    </span>
  );
}

/* ---------------------------- Nút thao tác ---------------------------- */
/**
 * Nút chạy một thao tác async (thường là giao dịch on-chain): khi chạy hiện "Đang xử lý…",
 * xong thì hiện kết quả trong hộp thông báo kèm liên kết "xem giao dịch" hoặc mã giao dịch.
 */
export function ActionButton({ label, run, onDone, disabled, className, icon }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  async function click() {
    setBusy(true);
    setMsg(null);
    try {
      const out = await run();
      setMsg({ ok: true, text: out?.text || "Thành công", hash: out?.hash });
      onDone?.(out);
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }
  const link = msg?.hash && txUrl(msg.hash);
  return (
    <span className="action">
      <button type="button" className={className} onClick={click} disabled={busy || disabled}>
        {busy ? <span className="spin" /> : icon && <Icon name={icon} size={15} />}
        {busy ? "Đang xử lý…" : label}
      </button>
      {msg && (
        <Notice tone={msg.ok ? "ok" : "danger"}>
          {msg.text}
          {msg.hash && (
            <>
              {" "}
              {link ? (
                <a href={link} target="_blank" rel="noreferrer">
                  xem giao dịch
                </a>
              ) : (
                <span className="mono">Mã giao dịch {cut(msg.hash, 10, 6)}</span>
              )}
            </>
          )}
        </Notice>
      )}
    </span>
  );
}
