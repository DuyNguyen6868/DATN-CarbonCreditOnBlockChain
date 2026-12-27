"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, SIGNED_OUT } from "@/lib/api";
import { getSigner } from "@/lib/chain";

// Dấu "có thể đang đăng nhập" để khách không phải gọi /auth/me; phiên thật nằm trong cookie HttpOnly.
const HINT_KEY = "carbon.session";
const setHint = (on) => {
  try {
    if (on) localStorage.setItem(HINT_KEY, "1");
    else localStorage.removeItem(HINT_KEY);
    localStorage.removeItem("carbon.jwt"); // JWT của phiên bản trước
  } catch {
    /* localStorage không dùng được: bỏ qua */
  }
};

const WalletContext = createContext(null);
export const useWallet = () => useContext(WalletContext);

/**
 * Quản lý phiên đăng nhập bằng ví: kết nối MetaMask, ký thông điệp đăng nhập,
 * giữ thông tin tài khoản (vai trò) từ backend. Token phiên do trình duyệt giữ trong cookie HttpOnly.
 */
export default function WalletProvider({ children }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  // ready = đã kiểm tra xong phiên đăng nhập cũ (tránh nháy nội dung dành cho khách khi đang tải).
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setUser(await api("/auth/me"));
    } catch {
      setUser(null);
      setHint(false);
    }
  }, []);

  useEffect(() => {
    let hinted = false;
    try {
      hinted = localStorage.getItem(HINT_KEY) === "1";
    } catch {
      /* localStorage không dùng được: coi như chưa đăng nhập */
    }
    if (hinted) refresh().finally(() => setReady(true));
    else setReady(true);

    // Phiên hết hạn hoặc bị thu hồi trong lúc đang mở trang
    const onSignedOut = () => {
      setUser(null);
      setHint(false);
    };
    const onChange = () => logout();
    window.addEventListener(SIGNED_OUT, onSignedOut);
    window.ethereum?.on?.("accountsChanged", onChange);
    return () => {
      window.removeEventListener(SIGNED_OUT, onSignedOut);
      window.ethereum?.removeListener?.("accountsChanged", onChange);
    };
  }, [refresh]);

  async function login(role, organization) {
    setError("");
    try {
      const signer = await getSigner();
      const address = await signer.getAddress();
      const { nonce, message } = await api("/auth/nonce", { method: "POST", body: { address } });
      const signature = await signer.signMessage(message);
      const res = await api("/auth/login", { method: "POST", body: { address, nonce, signature, role, organization } });
      setHint(true);
      setUser(res.user);
    } catch (e) {
      setError(e.shortMessage || e.message);
    }
  }

  function logout() {
    // Backend tăng phiên bản phiên nên token cũ mất hiệu lực ngay cả khi đã bị sao chép
    api("/auth/logout", { method: "POST" }).catch(() => {});
    setHint(false);
    setUser(null);
  }

  return (
    <WalletContext.Provider value={{ user, ready, error, login, logout, refresh }}>{children}</WalletContext.Provider>
  );
}
