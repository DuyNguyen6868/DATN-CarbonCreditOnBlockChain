# Đặt Cloudflare trước máy chủ

Nginx và Express chặn được một máy gửi quá nhiều yêu cầu. Khi hàng nghìn máy cùng gửi, đường truyền của máy chủ
nghẽn trước khi Nginx kịp từ chối, nên lưu lượng đó phải bị chặn ở mạng của Cloudflare. Tên mục trong bảng điều khiển
có thể đổi theo thời gian và theo gói; khi lệch thì theo tài liệu gốc ở cuối trang.

## Thiết lập lần đầu

1. **DNS**: thêm tên miền vào Cloudflare, tạo bản ghi A trỏ tới máy chủ và bật proxy (đám mây màu cam). Rà các bản ghi
   khác: chỉ một bản ghi không bật proxy (ví dụ `ssh.`, `mail.`) cũng đủ lộ IP máy chủ.
2. **Đổi IP máy chủ** nếu IP hiện tại từng công khai, vì kẻ tấn công có thể tra được bản ghi DNS cũ.
3. **SSL/TLS**: chọn chế độ *Full (strict)*. Chế độ *Flexible* để đoạn từ Cloudflare tới máy chủ không mã hóa.
   Chứng chỉ cho Nginx có thể lấy từ Cloudflare Origin CA; lưu thành `certs/fullchain.pem` và `certs/privkey.pem`.
4. **Lấy đúng IP khách**: chạy `./update-cloudflare-ips.sh` rồi khởi động lại Nginx. Bỏ qua bước này thì mọi khách mang IP của
   Cloudflare và dùng chung một ngưỡng rate limit, tức là một kẻ tấn công làm mọi người cùng bị chặn.
5. **Chỉ cho Cloudflare vào máy chủ** (bước quan trọng nhất, thiếu nó thì mọi lớp ở trên đều bị đi vòng):
   - Ở tường lửa của nhà cung cấp máy chủ, chỉ mở cổng 80 và 443 cho các dải IP tại <https://www.cloudflare.com/ips/>.
     Không dựa vào `ufw`: cổng do Docker mở đi thẳng qua iptables và bỏ qua luật của `ufw`.
     Cách làm ngay trên máy chủ: `sudo ./cloudflare-firewall.sh` (dùng chuỗi DOCKER-USER, chạy lại mỗi lần máy khởi động).
   - Bật *Authenticated Origin Pulls*, tải chứng chỉ CA theo tài liệu [2] về `certs/cloudflare-origin-pull-ca.pem`, rồi bỏ dấu
     `#` ở hai dòng `ssl_client_certificate`, `ssl_verify_client` trong `nginx/templates/default.conf.template`.
     Danh sách IP vẫn cho phép khách hàng khác của Cloudflare kết nối tới, còn chứng chỉ riêng theo zone thì chặn được cả trường hợp đó.
6. **DDoS managed ruleset**: giữ mức mặc định (High).
7. **WAF**: bật bộ luật quản lý sẵn có trong gói đang dùng, để chế độ ghi nhận vài ngày trước khi chuyển sang chặn.
8. **Rate limiting rule**: ưu tiên `/api/auth/*`, sau đó `/api/*`. Đặt ngưỡng cao hơn ngưỡng của Nginx để người dùng thật
   không bị chặn ở hai nơi vì cùng một lý do.
9. **Cache**: cho phép cache `/_next/static/*`. Không cache `/api/*` vì phản hồi phụ thuộc phiên đăng nhập.

## Khi đang bị tấn công

1. Bật *Under Attack mode*. Khách phải qua một trang kiểm tra khoảng năm giây, và script gọi API sẽ bị chặn, nên đây là biện pháp
   tạm thời.
2. Xem *Security Events*: nếu lưu lượng tập trung ở một đường dẫn, quốc gia hoặc ASN thì tạo luật chặn đúng nhóm đó, rồi tắt
   Under Attack mode.
3. Nếu máy chủ vẫn nghẽn trong khi Cloudflare báo bình thường, kẻ tấn công đang gọi thẳng IP gốc: kiểm lại bước 5 và đổi IP.
4. Blockchain không phụ thuộc website: tín chỉ, số dư và chứng nhận hủy vẫn tra được trên Etherscan trong lúc hệ thống bị nghẽn.

## Kiểm tra sau khi thiết lập

```sh
dig +short ten-mien                                   # phải ra IP của Cloudflare, không phải IP máy chủ
curl -m 5 -k https://IP-MAY-CHU/                      # từ máy ngoài Cloudflare: phải hết giờ hoặc bị từ chối
curl -sI https://ten-mien/ | grep -i cf-ray           # yêu cầu có đi qua Cloudflare
```

Không thử DDoS vào hệ thống đang chạy qua Cloudflare hay máy chủ thuê khi chưa có sự đồng ý của nhà cung cấp.

## Chưa kiểm chứng

Ngày 28/12/2026 đã làm các bước 1, 3, 4 và phần giới hạn IP của bước 5 với `carbonchainvn.me`: trang chạy qua Cloudflare, gọi thẳng IP
máy chủ thì hết giờ. Chưa làm Authenticated Origin Pulls và các bước 6 đến 9.

## Tài liệu

1. Protect your origin server: <https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/>
2. Authenticated Origin Pulls: <https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/>
3. Proactive DDoS defense: <https://developers.cloudflare.com/ddos-protection/best-practices/proactive-defense/>
4. Under Attack mode: <https://developers.cloudflare.com/fundamentals/reference/under-attack-mode/>
