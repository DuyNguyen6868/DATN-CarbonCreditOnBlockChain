"use client";
import Link from "next/link";
import { useState } from "react";
import { isAddress } from "ethers";
import { api } from "@/lib/api";
import { sendTx, getContracts, deployment } from "@/lib/chain";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, ActionButton, fmt, date, sum, PageHeader, Section, Stat, Badge, Empty, Field, Icon,
} from "@/components/ui";

const SYNC_DELAY = 6000; // chờ bộ đồng bộ sự kiện của backend

/** Biểu mẫu hủy: số lượng + người thụ hưởng + lý do, dùng cho hủy trực tiếp và hủy từ pool. */
function RetireForm({ max, onRetire, label = "Hủy tín chỉ", hint }) {
  const [amount, setAmount] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [reason, setReason] = useState("");
  const tooMuch = Number(amount) > max;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="form-row" style={{ gridTemplateColumns: "120px minmax(0,1fr) minmax(0,1.3fr)" }}>
        <Field label="Số lượng" required hint={`Tối đa ${fmt(max)}`}>
          <input type="number" min="1" max={max} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Người thụ hưởng" required hint="Ghi trên chứng nhận">
          <input value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)} placeholder="VD: Công ty B" />
        </Field>
        <Field label="Lý do" hint={hint || "VD: bù trừ phát thải 2026"}>
          <input value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
      <div className="form-actions">
        <ActionButton
          label={label}
          className="danger"
          disabled={!(Number(amount) > 0) || tooMuch || !beneficiary}
          run={() => onRetire(amount, beneficiary, reason)}
        />
        {tooMuch && <span className="small error">Vượt quá phần còn lại của lô (hợp đồng sẽ từ chối ExceedsRemaining)</span>}
      </div>
    </div>
  );
}

function LotHeader({ u, pool }) {
  return (
    <div className="panel-head">
      <div>
        <div className="card-title">
          <h3>Lô #{u.token_id}</h3>
          <Badge status={pool ? "Pool" : "Held"} />
        </div>
        <p className="muted" style={{ margin: "4px 0 0" }}>
          {u.registry_project_id} · {u.project_name} · vintage {u.vintage_year} · sê-ri{" "}
          <b className="mono" style={{ color: "var(--text)" }}>
            {fmt(u.unit_block_start)}–{fmt(u.unit_block_end)}
          </b>
        </p>
      </div>
      <span className="amount">
        {pool ? "còn " : ""}
        {fmt(u.unit_count)}
        <small>tCO₂e</small>
      </span>
    </div>
  );
}

export default function WalletPage() {
  const { user } = useWallet();
  const me = user?.wallet_address;
  const [tick, setTick] = useState(0);
  const reloadLater = () => setTimeout(() => setTick((x) => x + 1), SYNC_DELAY);

  const lots = useLoad(() => (me ? api(`/units?owner=${me}&status=Held&in_pool=false`) : Promise.resolve([])), [me, tick]);
  const pooled = useLoad(() => api("/units?status=Held&in_pool=true"), [tick]);
  const certs = useLoad(() => (me ? api(`/retirements?retiree=${me}`) : Promise.resolve([])), [me, tick]);
  const balance = useLoad(async () => {
    if (!me || !deployment) return null;
    const { pool } = await getContracts();
    return pool.balanceOf(me);
  }, [me, tick]);

  const [to, setTo] = useState("");
  const [amt, setAmt] = useState("");

  if (!user) return <Empty title="Chưa kết nối ví">Bấm "Kết nối MetaMask" để xem tín chỉ của bạn.</Empty>;

  const done = (out) => {
    reloadLater();
    return out;
  };
  const pcc = balance.data === null || balance.data === undefined ? null : Number(balance.data);

  return (
    <>
      <PageHeader
        eyebrow="Mọi tài khoản đã đăng nhập"
        title="Ví tín chỉ"
        desc="Quản lý tín chỉ của ví đang kết nối: lô NFT (giữ nguyên dãy sê-ri), token PCC (1 PCC = 1 tCO₂e, dùng để mua bán từng phần) và các chứng nhận hủy."
        actions={
          <button className="ghost" onClick={() => setTick((x) => x + 1)}>
            <Icon name="refresh" size={15} />
            Làm mới
          </button>
        }
      />

      <div className="stats">
        <Stat label="Số dư token PCC" value={pcc === null ? "—" : fmt(pcc)} unit="PCC" tone="info" hint="1 PCC = 1 tCO₂e trong pool" />
        <Stat label="Trong các lô NFT đang giữ" value={fmt(sum(lots.data, "unit_count"))} unit="tCO₂e" tone="ok" hint={`${fmt(lots.data?.length)} lô ERC-721`} />
        <Stat label="Đã hủy (bù trừ)" value={fmt(sum(certs.data, "amount"))} unit="tCO₂e" tone="danger" hint={`${fmt(certs.data?.length)} chứng nhận`} />
      </div>
      {balance.error && (
        <p className="small error" style={{ marginTop: 8 }}>
          Không đọc được số dư PCC: {balance.error}
        </p>
      )}

      <Section title="Lô tín chỉ (NFT ERC-721) đang giữ" count={lots.data?.length} desc="Lô trong ví của bạn. Có thể nạp cả lô vào pool để nhận PCC, hoặc hủy trực tiếp một phần.">
        <Status {...lots} />
        {lots.data?.map((u) => (
          <div key={u.id} className="panel">
            <LotHeader u={u} />
            <div className="split" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)" }}>
              <div className="box">
                <h4>Nạp vào pool</h4>
                <p className="desc">
                  Chuyển lô vào hợp đồng CarbonPool và nhận ngay {fmt(u.unit_count)} PCC. Có thể đổi lại cả lô sau bằng cách đốt PCC.
                </p>
                <ActionButton
                  label="Nạp vào pool → nhận PCC"
                  run={() =>
                    sendTx(({ nft, signer }) =>
                      signer.getAddress().then((a) => nft["safeTransferFrom(address,address,uint256)"](a, deployment.CarbonPool, u.token_id))
                    , `Đã nạp lô #${u.token_id}, nhận ${fmt(u.unit_count)} PCC`).then(done)
                  }
                />
              </div>
              <div className="box">
                <h4>Hủy tín chỉ trực tiếp từ lô</h4>
                <p className="desc">Hủy bắt đầu từ sê-ri nhỏ nhất còn lại; mỗi lần hủy tạo một chứng nhận công khai.</p>
                <RetireForm
                  max={Number(u.unit_count)}
                  onRetire={(a, b, r) => sendTx(({ nft }) => nft.retire(u.token_id, a, b, r), "Đã hủy tín chỉ").then(done)}
                />
              </div>
            </div>
          </div>
        ))}
        {lots.data && !lots.data.length && <Empty title="Không có lô nào">Lô sẽ hiện ở đây khi cơ quan quản lý phát hành cho ví này hoặc khi bạn đổi lại lô từ pool.</Empty>}
      </Section>

      <Section title="Chuyển token PCC" desc="Chuyển PCC cho ví khác (ví dụ bán tín chỉ cho doanh nghiệp). Giao dịch ký bằng MetaMask.">
        <div className="panel">
          <div className="form-row" style={{ gridTemplateColumns: "minmax(0,2fr) 160px auto" }}>
            <Field label="Địa chỉ ví nhận" required hint={to && !isAddress(to) ? "Địa chỉ không hợp lệ" : "Dạng 0x… gồm 42 ký tự"}>
              <input placeholder="0x…" value={to} onChange={(e) => setTo(e.target.value)} style={{ fontFamily: "var(--mono)" }} />
            </Field>
            <Field label="Số lượng (PCC)" required hint={pcc !== null ? `Số dư: ${fmt(pcc)}` : ""}>
              <input type="number" min="1" value={amt} onChange={(e) => setAmt(e.target.value)} />
            </Field>
            <div style={{ paddingBottom: 22 }}>
              <ActionButton
                label="Chuyển"
                disabled={!isAddress(to) || !(Number(amt) > 0)}
                run={() => sendTx(({ pool }) => pool.transfer(to, amt), `Đã chuyển ${fmt(amt)} PCC`).then(done)}
              />
            </div>
          </div>
        </div>
      </Section>

      <Section
        title="Các lô trong pool (hủy hoặc đổi lại bằng PCC)"
        count={pooled.data?.length}
        desc="Lô do mọi người nạp vào pool. Người giữ PCC hủy một phần lô (đốt PCC tương ứng) hoặc đổi lại cả lô về ví."
      >
        <Status {...pooled} />
        {pooled.data?.map((u) => (
          <div key={u.id} className="panel">
            <LotHeader u={u} pool />
            <div className="split" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
              <div className="box">
                <h4>Hủy tín chỉ qua pool</h4>
                <p className="desc">
                  Đốt số PCC bằng số lượng hủy. Số dư PCC hiện có: <b>{pcc === null ? "—" : fmt(pcc)}</b>.
                </p>
                <RetireForm
                  max={Number(u.unit_count)}
                  onRetire={(a, b, r) => sendTx(({ pool }) => pool.retire(u.token_id, a, b, r), "Đã đốt PCC và hủy tín chỉ").then(done)}
                />
              </div>
              <div className="box">
                <h4>Đổi lại cả lô</h4>
                <p className="desc">Đốt {fmt(u.unit_count)} PCC để rút lô NFT này về ví của bạn.</p>
                <ActionButton
                  label={`Đổi lại cả lô (đốt ${fmt(u.unit_count)} PCC)`}
                  className="ghost"
                  disabled={pcc !== null && pcc < Number(u.unit_count)}
                  run={() => sendTx(({ pool }) => pool.redeem(u.token_id), `Đã rút lô #${u.token_id} về ví`).then(done)}
                />
                {pcc !== null && pcc < Number(u.unit_count) && (
                  <p className="small muted" style={{ margin: "8px 0 0" }}>
                    Cần {fmt(u.unit_count)} PCC, ví đang có {fmt(pcc)} PCC.
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
        {pooled.data && !pooled.data.length && <Empty title="Pool đang trống" />}
      </Section>

      <Section title="Chứng nhận hủy của tôi" count={certs.data?.length} desc="Mỗi chứng nhận là trang công khai, ai có liên kết đều kiểm tra được.">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Chứng nhận</th>
                <th>Dự án</th>
                <th>Dãy sê-ri đã hủy</th>
                <th className="num">Số lượng</th>
                <th>Người thụ hưởng</th>
                <th>Ngày hủy</th>
              </tr>
            </thead>
            <tbody>
              {certs.data?.map((c) => (
                <tr key={c.certificate_id}>
                  <td>
                    <Link href={`/certificates/${c.certificate_id}`} className="strong">
                      #{c.certificate_id}
                    </Link>
                  </td>
                  <td>
                    {c.registry_project_id}
                    <span className="cell-sub">vintage {c.vintage_year}</span>
                  </td>
                  <td className="mono">
                    {fmt(c.serial_from)}–{fmt(c.serial_to)}
                  </td>
                  <td className="num">{fmt(c.amount)} tCO₂e</td>
                  <td>{c.beneficiary}</td>
                  <td>{date(c.retired_at)}</td>
                </tr>
              ))}
              {certs.data && !certs.data.length && (
                <tr>
                  <td colSpan={6} className="empty">
                    Chưa có chứng nhận hủy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
