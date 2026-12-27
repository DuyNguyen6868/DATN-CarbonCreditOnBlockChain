import { BrowserProvider, Contract, Interface } from "ethers";
import contracts from "./contracts.json";

export const deployment = contracts.deployment;
// Mạng Hardhat cục bộ (31337) không có trình duyệt khối, nên bỏ qua NEXT_PUBLIC_EXPLORER khi chạy mạng này.
export const EXPLORER = deployment?.chainId === 31337 ? "" : process.env.NEXT_PUBLIC_EXPLORER || "";

export const txUrl = (hash) => (EXPLORER ? `${EXPLORER}/tx/${hash}` : null);
export const addressUrl = (a) => (EXPLORER ? `${EXPLORER}/address/${a}` : null);

export function hasWallet() {
  return typeof window !== "undefined" && Boolean(window.ethereum);
}

// Thông tin mạng để MetaMask thêm mạng khi chưa có (EIP-3085). Sepolia có sẵn trong MetaMask nên chỉ cần chuyển.
const NETWORKS = {
  31337: { chainName: "Hardhat Local", rpcUrls: [process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545"] },
  11155111: {
    chainName: "Sepolia",
    rpcUrls: [process.env.NEXT_PUBLIC_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"],
    blockExplorerUrls: EXPLORER ? [EXPLORER] : undefined,
  },
};

/** Yêu cầu MetaMask chuyển sang mạng của hợp đồng; nếu ví chưa có mạng đó (lỗi 4902) thì đề nghị thêm mạng. */
async function switchNetwork(chainId) {
  const hexId = "0x" + chainId.toString(16);
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hexId }] });
  } catch (e) {
    const code = e?.code ?? e?.data?.originalError?.code;
    if (code === 4001) throw new Error(`Bạn đã từ chối chuyển mạng; hệ thống cần mạng ${chainId}`);
    if (code !== 4902 || !NETWORKS[chainId]) throw e;
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{ chainId: hexId, nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, ...NETWORKS[chainId] }],
    });
  }
}

export async function getSigner() {
  if (!hasWallet()) throw new Error("Chưa cài MetaMask");
  let provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const net = await provider.getNetwork();
  if (deployment && Number(net.chainId) !== deployment.chainId) {
    await switchNetwork(deployment.chainId);
    // Provider cũ đã ghi nhớ mạng trước, tạo provider mới sau khi chuyển mạng.
    provider = new BrowserProvider(window.ethereum);
    const now = await provider.getNetwork();
    if (Number(now.chainId) !== deployment.chainId)
      throw new Error(`MetaMask đang ở mạng ${now.chainId}, cần chuyển sang mạng ${deployment.chainId}`);
  }
  return provider.getSigner();
}

/** Trả về {nft, pool} gắn với ví đang kết nối để ký giao dịch. */
export async function getContracts() {
  if (!deployment) throw new Error("Chưa có địa chỉ hợp đồng: chạy deploy rồi `npm run export` trong contracts/");
  const signer = await getSigner();
  return {
    signer,
    nft: new Contract(deployment.CarbonCreditNFT, contracts.abi.CarbonCreditNFT, signer),
    pool: new Contract(deployment.CarbonPool, contracts.abi.CarbonPool, signer),
  };
}

const INTERFACES = Object.values(contracts.abi).map((abi) => new Interface(abi));

/**
 * Tìm custom error của hợp đồng trong lỗi ethers. Khi gửi giao dịch, ethers v6 chỉ kèm dữ liệu thô (e.data) chứ không
 * giải mã; phải thử cả hai ABI vì lời gọi qua pool có thể trả về lỗi của CarbonCreditNFT.
 */
function revertOf(e) {
  if (e?.revert) return e.revert;
  for (const i of INTERFACES) {
    try {
      const parsed = i.parseError(e.data);
      if (parsed) return parsed;
    } catch {
      /* không có dữ liệu lỗi hoặc không thuộc ABI này */
    }
  }
  return null;
}

/** Lấy thông điệp lỗi dễ đọc từ lỗi ethers (bao gồm tên custom error của hợp đồng). */
export function chainError(e) {
  if (e?.code === "ACTION_REJECTED") return "Bạn đã từ chối giao dịch trong MetaMask";
  const revert = revertOf(e);
  if (revert?.name) return `Hợp đồng từ chối: ${revert.name}(${(revert.args || []).join(", ")})`;
  return e?.shortMessage || e?.message || String(e);
}

export const short = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");

/**
 * Gửi giao dịch, chờ xác nhận, trả về {hash, text, receipt}; lỗi được đổi sang thông điệp dễ đọc.
 * `text` có thể là hàm (receipt, contracts) => chuỗi, dùng khi thông báo cần dữ liệu từ sự kiện.
 */
export async function sendTx(build, text = "Giao dịch đã được xác nhận") {
  try {
    const c = await getContracts();
    const tx = await build(c);
    const receipt = await tx.wait();
    return { hash: tx.hash, receipt, text: typeof text === "function" ? text(receipt, c) : text };
  } catch (e) {
    throw new Error(chainError(e));
  }
}
