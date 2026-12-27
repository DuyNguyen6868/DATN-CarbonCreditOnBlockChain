import "./globals.css";
import { Be_Vietnam_Pro } from "next/font/google";
import WalletProvider from "@/components/WalletProvider";
import Nav, { Footer } from "@/components/Nav";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

// CSP dùng nonce mới cho mỗi yêu cầu (proxy.js) nên trang phải kết xuất động, không dùng bản HTML dựng sẵn.
export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Carbon Registry — Hệ thống quản lý tín chỉ các-bon",
    template: "%s | Carbon Registry",
  },
  description: "Hệ thống quản lý và tra cứu công khai tín chỉ các-bon trên blockchain (ĐATN)",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body>
        <WalletProvider>
          <Nav />
          <main>{children}</main>
          <Footer />
        </WalletProvider>
      </body>
    </html>
  );
}
