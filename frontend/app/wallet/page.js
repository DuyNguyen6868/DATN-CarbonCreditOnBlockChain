"use client";
import Link from "next/link";
import { useState } from "react";
import { isAddress } from "ethers";
import { api } from "@/lib/api";
import { sendTx, getContracts, deployment, hasWallet } from "@/lib/chain";
import { useWallet } from "@/components/WalletProvider";
import {
  useLoad, Status, ActionButton, fmt, date, sum, PageHeader, Section, Stat, Badge, Empty, Field, Icon, Notice,
  MetaMaskNotice,
} from "@/components/ui";

const SYNC_DELAY = 6000; // chờ bộ đồng bộ sự kiện của backend

/** Biểu mẫu hủy: số lượng + người thụ hưởng + lý do + tóm tắt cảnh báo không hoàn tác ngay trên nút. */
function RetireForm({ tokenId, max, pccBalance = null, onRetire, label = "Hủy tín chỉ", hint }) {
  const [amount, setAmount] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [reason, setReason] = useState("");
  const qty = Number(amount);
  const tooMuch = qty > max;
  const overPcc = pccBalance !== null && qty > 0 && qty > pccBalance;
  const canPreview = qty > 0 || beneficiary.trim();

  return (
    <div className="stack-md">
      <div className="form-row form-row-retire">
        <Field label="Số lượng" required hint={`Tối đa ${fmt(max)}`} hintError={tooMuch}>
          <input type="number" min="1" max={max} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Người thụ hưởng" required hint="Ghi trên chứng nhận">
          <input value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)} placeholder="VD: Công ty B" />
        </Field>
        <Field label="Lý do" hint={hint || "VD: bù trừ phát thải 2026"}>
          <input value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>

      {overPcc && (
        <Notice tone="warn">
          Số lượng hủy ({fmt(qty)} tCO₂e) lớn hơn số dư PCC hiện có ({fmt(pccBalance)} PCC). Giao dịch qua pool có thể
          thất bại do không đủ token để đốt.
        </Notice>
      )}

      {tooMuch && (
        <Notice tone="danger">
          Vượt quá phần còn lại của lô (hợp đồng sẽ từ chối <span className="mono">ExceedsRemaining</span>).
        </Notice>
      )}

      <div className="retire-summary" role="note">
        <Icon name="alert" size={15} />
        <span>
          {canPreview ? (
            <>
              Sắp hủy <b>{qty > 0 ? `${fmt(qty)} tCO₂e` : "—"}</b> từ <b>lô #{tokenId}</b> cho{" "}
              <b>{beneficiary.trim() || "—"}</b> — <b>không thể hoàn tác</b> sau khi ký trên blockchain.
            </>
          ) : (
            <>
              Thao tác hủy tín chỉ là vĩnh viễn và <b>không thể hoàn tác</b>. Nhập số lượng và người thụ hưởng để kiểm
              tra tóm tắt trước khi ký.
            </>
          )}
        </span>
      </div>

      <div className="form-actions">
        <ActionButton
          label={label}
          className="danger"
          disabled={!(qty > 0) || tooMuch || !beneficiary.trim()}
          run={() => onRetire(amount, beneficiary, reason)}
        />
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
        <p className="lot-meta">
          <span className="mono">{u.registry_project_id}</span> · {u.project_name} · vintage {u.vintage_year} · sê-ri{" "}
          <strong className="mono tabular">
            {fmt(u.unit_block_start)}–{fmt(u.unit_block_end)}
          </strong>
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
  const { user, ready } = useWallet();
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

  if (!ready) return <Status loading />;
  if (!user) return <Empty title="Chưa kết nối ví">Bấm &ldquo;Kết nối MetaMask&rdquo; để xem tín chỉ của bạn.</Empty>;

  const done = (out) => {
    reloadLater();
    return out;
  };
  const pcc = balance.data === null || balance.data === undefined ? null : Number(balance.data);
  const badAddr = Boolean(to) && !isAddress(to);

  return (
    <>
      <PageHeader
        eyebrow="Mọi tài khoản đã đăng nhập"
        title="Ví tín chỉ"
        desc="Quản lý tín chỉ của ví đang kết nối: lô NFT (giữ nguyên dãy sê-ri), token PCC (1 PCC = 1 tCO₂e, dùng để mua bán từng phần) và các chứng nhận hủy."
        actions={
          <button type="button" className="ghost" onClick={() => setTick((x) => x + 1)}>
            <Icon name="refresh" size={15} />
            Làm mới
          </button>
        }
      />

      <div className="stats">
        <Stat label="Số dư token PCC" value={pcc === null ? "—" : fmt(pcc)} unit="PCC" tone="info" hint="1 PCC = 1 tCO₂e trong pool" />
        <Stat
          label="Trong các lô NFT đang giữ"
          value={fmt(sum(lots.data, "unit_count"))}
          unit="tCO₂e"
          tone="ok"
          hint={`${fmt(lots.data?.length)} lô ERC-721`}
        />
        <Stat
          label="Đã hủy (bù trừ)"
          value={fmt(sum(certs.data, "amount"))}
          unit="tCO₂e"
          tone="danger"
          hint={`${fmt(certs.data?.length)} chứng nhận`}
        />
      </div>
      {balance.error && (
        <div className="mt-2">
          {!hasWallet() ? (
            <MetaMaskNotice compact />
          ) : (
            <Notice tone="danger">Không đọc được số dư PCC: {balance.error}</Notice>
          )}
        </div>
      )}

      <Section
        title="Lô tín chỉ (NFT ERC-721) đang giữ"
        count={lots.data?.length}
        desc="Lô trong ví của bạn. Nạp pool (xanh dương) có thể đổi lại sau; hủy tín chỉ (đỏ) là vĩnh viễn."
      >
        <Status {...lots} onRetry={() => setTick((x) => x + 1)} />
        {lots.data?.map((u) => (
          <article key={u.id} className="panel">
            <LotHeader u={u} />
            <div className="split-1-2">
              <div className="box box-pool">
                <h4>Nạp vào pool (đổi lại được)</h4>
                <p className="desc">
                  Chuyển lô vào hợp đồng CarbonPool và nhận ngay {fmt(u.unit_count)} PCC. Có thể đổi lại cả lô sau bằng
                  cách đốt PCC.
                </p>
                <ActionButton
                  label="Nạp vào pool → nhận PCC"
                  run={() =>
                    sendTx(
                      ({ nft, signer }) =>
                        signer
                          .getAddress()
                          .then((a) => nft["safeTransferFrom(address,address,uint256)"](a, deployment.CarbonPool, u.token_id)),
                      `Đã nạp lô #${u.token_id}, nhận ${fmt(u.unit_count)} PCC`
                    ).then(done)
                  }
                />
              </div>
              <div className="box box-retire">
                <h4>Hủy tín chỉ trực tiếp từ lô (vĩnh viễn)</h4>
                <p className="desc">Hủy bắt đầu từ sê-ri nhỏ nhất còn lại; mỗi lần hủy tạo một chứng nhận công khai.</p>
                <RetireForm
                  tokenId={u.token_id}
                  max={Number(u.unit_count)}
                  onRetire={(a, b, r) =>
                    sendTx(({ nft }) => nft.retire(u.token_id, a, b, r), "Đã hủy tín chỉ").then(done)
                  }
                />
              </div>
            </div>
          </article>
        ))}
        {lots.data && !lots.data.length && (
          <Empty title="Không có lô nào">
            Lô sẽ hiện ở đây khi cơ quan quản lý phát hành cho ví này hoặc khi bạn đổi lại lô từ pool.
          </Empty>
        )}
      </Section>

      <Section title="Chuyển token PCC" desc="Chuyển PCC cho ví khác (ví dụ bán tín chỉ cho doanh nghiệp). Giao dịch ký bằng MetaMask.">
        <div className="panel">
          <div className="form-row form-row-transfer">
            <Field
              label="Địa chỉ ví nhận"
              required
              hint={badAddr ? "Địa chỉ không hợp lệ" : "Dạng 0x… gồm 42 ký tự"}
              hintError={badAddr}
            >
              <input
                className="mono"
                placeholder="0x…"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </Field>
            <Field label="Số lượng (PCC)" required hint={pcc !== null ? `Số dư: ${fmt(pcc)}` : ""}>
              <input type="number" min="1" value={amt} onChange={(e) => setAmt(e.target.value)} />
            </Field>
            <div className="form-row-submit">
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
        desc="Lô do mọi người nạp vào pool. Người giữ PCC hủy một phần lô (vĩnh viễn) hoặc đổi lại cả lô về ví (đổi lại được)."
      >
        <Status {...pooled} onRetry={() => setTick((x) => x + 1)} />
        {pooled.data?.map((u) => {
          const shortPcc = pcc !== null && pcc < Number(u.unit_count);
          return (
            <article key={u.id} className="panel">
              <LotHeader u={u} pool />
              <div className="split-2-1">
                <div className="box box-retire">
                  <h4>Hủy tín chỉ qua pool (vĩnh viễn)</h4>
                  <p className="desc">
                    Đốt số PCC bằng số lượng hủy. Số dư PCC hiện có: <b>{pcc === null ? "—" : fmt(pcc)}</b>.
                  </p>
                  <RetireForm
                    tokenId={u.token_id}
                    max={Number(u.unit_count)}
                    pccBalance={pcc}
                    onRetire={(a, b, r) =>
                      sendTx(({ pool }) => pool.retire(u.token_id, a, b, r), "Đã đốt PCC và hủy tín chỉ").then(done)
                    }
                  />
                </div>
                <div className="box box-pool">
                  <h4>Đổi lại cả lô (đốt PCC)</h4>
                  <p className="desc">Đốt {fmt(u.unit_count)} PCC để rút lô NFT này về ví của bạn.</p>
                  <ActionButton
                    label={`Đổi lại cả lô (đốt ${fmt(u.unit_count)} PCC)`}
                    className="ghost"
                    disabled={shortPcc}
                    run={() => sendTx(({ pool }) => pool.redeem(u.token_id), `Đã rút lô #${u.token_id} về ví`).then(done)}
                  />
                  {shortPcc && (
                    <p className="xs muted mt-2 m-0">
                      Cần {fmt(u.unit_count)} PCC, ví đang có {fmt(pcc)} PCC (thiếu {fmt(Number(u.unit_count) - pcc)} PCC).
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        {pooled.data && !pooled.data.length && <Empty title="Pool đang trống" />}
      </Section>

      <Section title="Chứng nhận hủy của tôi" count={certs.data?.length} desc="Mỗi chứng nhận là trang công khai, ai có liên kết đều kiểm tra được.">
        <Status {...certs} onRetry={() => setTick((x) => x + 1)} />
        {certs.data && (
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
                {certs.data.map((c) => (
                  <tr key={c.certificate_id}>
                    <td>
                      <Link href={`/certificates/${c.certificate_id}`} className="strong tabular">
                        #{c.certificate_id}
                      </Link>
                    </td>
                    <td>
                      <span className="mono">{c.registry_project_id}</span>
                      <span className="cell-sub">vintage {c.vintage_year}</span>
                    </td>
                    <td className="mono tabular">
                      {fmt(c.serial_from)}–{fmt(c.serial_to)}
                    </td>
                    <td className="num">{fmt(c.amount)} tCO₂e</td>
                    <td>{c.beneficiary}</td>
                    <td className="tabular nowrap">{date(c.retired_at)}</td>
                  </tr>
                ))}
                {!certs.data.length && (
                  <tr>
                    <td colSpan={6} className="empty">
                      Chưa có chứng nhận hủy.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
