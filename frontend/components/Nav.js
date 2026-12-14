"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useWallet } from "./WalletProvider";
import { short, deployment } from "@/lib/chain";
import { Icon, ROLE_LABEL, Notice } from "./ui";

export const NETWORK_NAME = { 31337: "Hardhat cục bộ", 11155111: "Sepolia" };

export default function Nav() {
  const { user, error, login, logout } = useWallet();
  const [role, setRole] = useState("BUYER");
  const path = usePathname();

  // Trang công khai trước, sau đó là trang theo vai trò của tài khoản đang đăng nhập.
  const links = [
    ["/", "Dự án", true],
    ["/lookup", "Tra cứu sê-ri", true],
    ["/owner", "Dự án của tôi", user?.role === "PROJECT_OWNER"],
    ["/verifier", "Thẩm định", user?.role === "VERIFIER"],
    ["/admin", "Quản trị", user?.role === "ADMIN"],
    ["/wallet", "Ví tín chỉ", Boolean(user)],
    ["/dashboard", "Dashboard", Boolean(user)],
  ].filter((l) => l[2]);
  const isActive = (href) => (href === "/" ? path === "/" || path.startsWith("/projects") : path.startsWith(href));
  const net = deployment ? NETWORK_NAME[deployment.chainId] || `chainId ${deployment.chainId}` : "chưa deploy";

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Icon name="leaf" size={19} />
          </span>
          <span className="brand-text">
            <b>Carbon Registry</b>
            <span>Sổ đăng ký tín chỉ các-bon</span>
          </span>
        </Link>
        <nav className="menu">
          {links.map(([href, label], i) => (
            <span key={href} style={{ display: "contents" }}>
              {i === 2 && <span className="sep" />}
              <Link href={href} className={isActive(href) ? "active" : ""}>
                {label}
              </Link>
            </span>
          ))}
        </nav>
        <div className="session">
          <span className="chip" title="Mạng blockchain chứa hợp đồng của hệ thống">
            <span className="live" />
            <b>{net}</b>
          </span>
          {user ? (
            <>
              <span className="user-chip" title={`${user.organization || ""} ${user.wallet_address}`}>
                <b>{ROLE_LABEL[user.role]}</b>
                <span>
                  {user.organization ? `${user.organization} · ` : ""}
                  <code>{short(user.wallet_address)}</code>
                </span>
              </span>
              <button className="ghost sm" onClick={logout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                title="Vai trò khi đăng ký lần đầu"
                style={{ width: "auto" }}
              >
                <option value="BUYER">Tôi là doanh nghiệp mua</option>
                <option value="PROJECT_OWNER">Tôi là chủ dự án</option>
              </select>
              <button onClick={() => login(role)}>
                <Icon name="wallet" size={15} />
                Kết nối MetaMask
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <div className="topbar-error">
          <Notice tone="danger">{error}</Notice>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>Carbon Registry · ĐATN 2026.1 · dữ liệu theo CAD Trust V2.0</span>
        {deployment && (
          <>
            <span>
              CarbonCreditNFT <code>{short(deployment.CarbonCreditNFT)}</code>
            </span>
            <span>
              CarbonPool (PCC) <code>{short(deployment.CarbonPool)}</code>
            </span>
            <span>Mạng {NETWORK_NAME[deployment.chainId] || deployment.chainId}</span>
          </>
        )}
      </div>
    </footer>
  );
}
