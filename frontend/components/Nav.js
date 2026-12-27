"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useWallet } from "./WalletProvider";
import { short, deployment } from "@/lib/chain";
import { Icon, ROLE_LABEL, Notice } from "./ui";
import { SITE_INFO, POLICY_LINKS, REGISTRY_LINKS } from "./siteInfo";

export const NETWORK_NAME = { 31337: "Hardhat cục bộ", 11155111: "Sepolia" };

const WORKSPACE_META = {
  "/owner": "Đăng ký dự án, gắn PDD và gửi yêu cầu cấp",
  "/verifier": "Xem hồ sơ và phê duyệt hoặc từ chối yêu cầu",
  "/admin": "Kiểm tra tham số, phát hành lô và phân quyền",
  "/wallet": "Giữ, chuyển token PCC và hủy tín chỉ",
  "/dashboard": "Theo dõi phát thải, hạn ngạch và mức bù trừ",
};

export default function Nav() {
  const { user, error, login, logout } = useWallet();
  const [role, setRole] = useState("BUYER");
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // "registry" | "policies" | "workspace" | null
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState(null);
  const navRef = useRef(null);
  const closeTimerRef = useRef(null);
  const openedByHoverRef = useRef(null);
  const triggerRefs = useRef({});
  const path = usePathname();

  const isHome = path === "/";
  const transparent = isHome && !scrolled && !mobileOpen;

  // Giữ nguyên điều kiện vai trò của từng trang trong khu vực làm việc
  const workspaceLinks = [
    ["/owner", "Dự án của tôi", user?.role === "PROJECT_OWNER"],
    ["/verifier", "Thẩm định", user?.role === "VERIFIER"],
    ["/admin", "Quản trị", user?.role === "ADMIN"],
    ["/wallet", "Ví tín chỉ", Boolean(user)],
    ["/dashboard", "Dashboard", Boolean(user)],
  ]
    .filter((l) => l[2])
    .map(([href, title]) => ({ href, title, desc: WORKSPACE_META[href] }));

  const net = deployment ? NETWORK_NAME[deployment.chainId] || `chainId ${deployment.chainId}` : "chưa deploy";

  const isRegistryActive = path === "/" || path.startsWith("/projects") || path.startsWith("/lookup");
  const isProcessActive = path.startsWith("/process");
  const isPoliciesActive = path.startsWith("/policies");
  const isAboutActive = path.startsWith("/about");
  const isWorkspaceActive = workspaceLinks.some((l) => path.startsWith(l.href));

  // Theo dõi cuộn trang để chuyển nền thanh điều hướng ở trang chủ
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Đóng menu khi chuyển trang
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileGroup(null);
  }, [path]);

  // Đóng menu khi bấm ra ngoài hoặc nhấn Esc (Esc trả con trỏ về nút đã mở menu)
  useEffect(() => {
    function onDocClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
        openedByHoverRef.current = null;
      }
    }
    function onKeyDown(e) {
      if (e.key === "Escape") {
        setOpenMenu((prev) => {
          if (prev && triggerRefs.current[prev]) {
            const inside = navRef.current?.contains(document.activeElement);
            if (inside) {
              requestAnimationFrame(() => triggerRefs.current[prev]?.focus());
            }
          }
          return null;
        });
        openedByHoverRef.current = null;
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  function hoverOpen(key) {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (openMenu !== key) openedByHoverRef.current = key;
    setOpenMenu(key);
  }
  function hoverClose(key) {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu((prev) => (prev === key ? null : prev));
      if (openedByHoverRef.current === key) openedByHoverRef.current = null;
    }, 120);
  }
  function toggleDropdown(key) {
    // Bấm ngay sau khi vừa mở bằng di chuột thì giữ menu mở (bấm lần nữa mới đóng)
    if (openMenu === key && openedByHoverRef.current === key) {
      openedByHoverRef.current = null;
      return;
    }
    openedByHoverRef.current = null;
    setOpenMenu((prev) => (prev === key ? null : key));
  }
  function onDropdownBlur(e, key) {
    const next = e.relatedTarget;
    if (!e.currentTarget.contains(next)) {
      setOpenMenu((prev) => (prev === key ? null : prev));
      if (openedByHoverRef.current === key) openedByHoverRef.current = null;
    }
  }
  function onTriggerKeyDown(e, key) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openedByHoverRef.current = null;
      setOpenMenu(key);
      requestAnimationFrame(() => {
        const panel = navRef.current?.querySelector(`[data-menu-panel="${key}"] a`);
        panel?.focus();
      });
    }
  }

  function closeAllMenus() {
    setOpenMenu(null);
    openedByHoverRef.current = null;
    setMobileOpen(false);
  }

  const headerClass = ["topbar", isHome ? "is-home" : "is-inner", transparent ? "is-transparent" : "is-solid"].join(" ");

  const renderDropdown = (key, label, items, active) => (
    <div
      className="nav-dd"
      onMouseEnter={() => hoverOpen(key)}
      onMouseLeave={() => hoverClose(key)}
      onBlur={(e) => onDropdownBlur(e, key)}
    >
      <button
        ref={(el) => {
          triggerRefs.current[key] = el;
        }}
        type="button"
        className={`nav-link nav-dd-trigger ${active ? "active" : ""}`}
        aria-expanded={openMenu === key}
        aria-controls={`nav-panel-${key}`}
        onClick={() => toggleDropdown(key)}
        onKeyDown={(e) => onTriggerKeyDown(e, key)}
      >
        <span>{label}</span>
        <Icon name="chevronDown" size={14} stroke={2.2} />
      </button>
      {openMenu === key && (
        <div id={`nav-panel-${key}`} className="nav-dd-panel" data-menu-panel={key}>
          {items.map((item) => {
            const current =
              item.href !== "/#du-an" &&
              (item.href === "/" ? path === "/" : path === item.href || path.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-dd-item ${current ? "is-current" : ""}`}
                aria-current={current ? "page" : undefined}
                onClick={closeAllMenus}
              >
                <span className="nav-dd-title">{item.title}</span>
                <span className="nav-dd-desc">{item.desc}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <header className={headerClass} ref={navRef}>
      {/* Tầng trên: thông tin mạng, FAQ và chọn vai trò đăng ký lần đầu */}
      <div className="topbar-util">
        <div className="topbar-util-inner">
          <div className="util-left">
            <span className="util-net" title="Mạng blockchain chứa hợp đồng của hệ thống">
              <span className="live" aria-hidden="true" />
              <span>Mạng:</span> <b>{net}</b>
            </span>
          </div>
          <div className="util-right">
            <Link
              href="/faq"
              className={`util-link ${path.startsWith("/faq") ? "is-current" : ""}`}
              aria-current={path.startsWith("/faq") ? "page" : undefined}
            >
              Câu hỏi thường gặp
            </Link>
            {user ? (
              <div className="util-session" title={`${user.organization ? `${user.organization} · ` : ""}${user.wallet_address}`}>
                <span className="util-session-role">{ROLE_LABEL[user.role]}</span>
                {user.organization && (
                  <span className="util-session-org" title={user.organization}>
                    {user.organization}
                  </span>
                )}
                <code className="util-session-addr">{short(user.wallet_address)}</code>
                <button type="button" className="util-logout-btn" onClick={logout}>
                  Đăng xuất
                </button>
              </div>
            ) : (
              <label className="util-role">
                <span className="sr-only">Vai trò khi đăng ký lần đầu</span>
                <select
                  className="util-role-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  aria-label="Vai trò khi đăng ký lần đầu"
                  title="Vai trò khi đăng ký lần đầu"
                >
                  <option value="BUYER">Vai trò: Doanh nghiệp mua</option>
                  <option value="PROJECT_OWNER">Vai trò: Chủ dự án</option>
                </select>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Tầng chính: logo, điều hướng hai tầng có menu xổ và tài khoản */}
      <div className="topbar-main">
        <div className="topbar-main-inner">
          <Link href="/" className="brand" onClick={closeAllMenus}>
            <span className="brand-mark">
              <Icon name="leaf" size={18} />
            </span>
            <span className="brand-text">
              <b>{SITE_INFO.name}</b>
              <span>{SITE_INFO.subtitle}</span>
            </span>
          </Link>

          <nav className="main-nav" aria-label="Điều hướng chính">
            {renderDropdown("registry", "Sổ đăng ký", REGISTRY_LINKS, isRegistryActive)}
            <Link
              href="/process"
              className={`nav-link ${isProcessActive ? "active" : ""}`}
              aria-current={isProcessActive ? "page" : undefined}
            >
              Quy trình và tiêu chuẩn
            </Link>
            {renderDropdown("policies", "Chính sách", POLICY_LINKS, isPoliciesActive)}
            <Link
              href="/about"
              className={`nav-link ${isAboutActive ? "active" : ""}`}
              aria-current={isAboutActive ? "page" : undefined}
            >
              Giới thiệu
            </Link>
            {user &&
              workspaceLinks.length > 0 &&
              renderDropdown("workspace", "Khu vực làm việc", workspaceLinks, isWorkspaceActive)}
          </nav>

          <div className="session">
            {!user && (
              <button type="button" className="nav-connect-btn" onClick={() => login(role)}>
                <Icon name="wallet" size={16} />
                Kết nối MetaMask
              </button>
            )}

            <button
              type="button"
              className="nav-mobile-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              <Icon name={mobileOpen ? "x" : "menu"} size={22} />
            </button>
          </div>
        </div>
      </div>

      {/* Menu di động (< 1024px) */}
      {mobileOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer" role="dialog" aria-label="Menu điều hướng">
          <div className="mobile-drawer-inner">
            <div className="mobile-group">
              <button
                type="button"
                className="mobile-group-btn"
                aria-expanded={mobileGroup === "registry"}
                onClick={() => setMobileGroup((g) => (g === "registry" ? null : "registry"))}
              >
                <span>Sổ đăng ký</span>
                <Icon name="chevronDown" size={16} />
              </button>
              {mobileGroup === "registry" && (
                <div className="mobile-sublist">
                  {REGISTRY_LINKS.map((item) => (
                    <Link key={item.href} href={item.href} onClick={closeAllMenus}>
                      <b>{item.title}</b>
                      <span>{item.desc}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/process"
              className={`mobile-link ${isProcessActive ? "active" : ""}`}
              aria-current={isProcessActive ? "page" : undefined}
              onClick={closeAllMenus}
            >
              Quy trình và tiêu chuẩn
            </Link>

            <div className="mobile-group">
              <button
                type="button"
                className="mobile-group-btn"
                aria-expanded={mobileGroup === "policies"}
                onClick={() => setMobileGroup((g) => (g === "policies" ? null : "policies"))}
              >
                <span>Chính sách</span>
                <Icon name="chevronDown" size={16} />
              </button>
              {mobileGroup === "policies" && (
                <div className="mobile-sublist">
                  {POLICY_LINKS.map((item) => (
                    <Link key={item.href} href={item.href} onClick={closeAllMenus}>
                      <b>{item.title}</b>
                      <span>{item.desc}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`mobile-link ${isAboutActive ? "active" : ""}`}
              aria-current={isAboutActive ? "page" : undefined}
              onClick={closeAllMenus}
            >
              Giới thiệu
            </Link>

            <Link
              href="/faq"
              className={`mobile-link ${path.startsWith("/faq") ? "active" : ""}`}
              aria-current={path.startsWith("/faq") ? "page" : undefined}
              onClick={closeAllMenus}
            >
              Câu hỏi thường gặp
            </Link>

            {user && workspaceLinks.length > 0 && (
              <div className="mobile-group">
                <button
                  type="button"
                  className="mobile-group-btn"
                  aria-expanded={mobileGroup === "workspace"}
                  onClick={() => setMobileGroup((g) => (g === "workspace" ? null : "workspace"))}
                >
                  <span>Khu vực làm việc</span>
                  <Icon name="chevronDown" size={16} />
                </button>
                {mobileGroup === "workspace" && (
                  <div className="mobile-sublist">
                    {workspaceLinks.map((item) => (
                      <Link key={item.href} href={item.href} onClick={closeAllMenus}>
                        <b>{item.title}</b>
                        <span>{item.desc}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mobile-session">
              {user ? (
                <>
                  <div className="mobile-user-info">
                    <b>{ROLE_LABEL[user.role]}</b>
                    <span>
                      {user.organization ? `${user.organization} · ` : ""}
                      <code>{short(user.wallet_address)}</code>
                    </span>
                  </div>
                  <button type="button" className="ghost" onClick={() => { logout(); closeAllMenus(); }}>
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <label className="field">
                    <span className="label">Vai trò khi đăng ký lần đầu</span>
                    <select value={role} onChange={(e) => setRole(e.target.value)}>
                      <option value="BUYER">Doanh nghiệp mua</option>
                      <option value="PROJECT_OWNER">Chủ dự án</option>
                    </select>
                  </label>
                  <button type="button" className="nav-connect-btn" onClick={() => login(role)}>
                    <Icon name="wallet" size={16} />
                    Kết nối MetaMask
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="topbar-error-wrap">
          <div className="topbar-error">
            <Notice tone="danger">{error}</Notice>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const net = deployment ? NETWORK_NAME[deployment.chainId] || `chainId ${deployment.chainId}` : "chưa deploy";
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <Link href="/" className="footer-brand">
              <span className="brand-mark">
                <Icon name="leaf" size={16} />
              </span>
              <b>{SITE_INFO.name}</b>
            </Link>
            <p>{SITE_INFO.description}</p>
          </div>

          <div className="footer-col">
            <h3>Sổ đăng ký</h3>
            <ul>
              <li><Link href="/#du-an">Danh sách dự án</Link></li>
              <li><Link href="/lookup">Tra cứu sê-ri</Link></li>
              <li><Link href="/process">Quy trình và tiêu chuẩn</Link></li>
              <li><Link href="/about">Giới thiệu</Link></li>
              <li><Link href="/faq">Câu hỏi thường gặp</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Chính sách</h3>
            <ul>
              {POLICY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Hợp đồng thông minh</h3>
            <dl className="footer-contracts">
              <div>
                <dt>Mạng blockchain</dt>
                <dd>{net}</dd>
              </div>
              {deployment && (
                <>
                  <div>
                    <dt>CarbonCreditNFT</dt>
                    <dd className="mono">{deployment.CarbonCreditNFT}</dd>
                  </div>
                  <div>
                    <dt>CarbonPool (PCC)</dt>
                    <dd className="mono">{deployment.CarbonPool}</dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </div>

        <div className="footer-bottom">
          {SITE_INFO.trialNotice && <p className="footer-trial">{SITE_INFO.trialNotice}</p>}
          <span>
            {SITE_INFO.shortFooterNote}
            {SITE_INFO.operator ? ` · ${SITE_INFO.operator}` : ""}
          </span>
        </div>
      </div>
    </footer>
  );
}
