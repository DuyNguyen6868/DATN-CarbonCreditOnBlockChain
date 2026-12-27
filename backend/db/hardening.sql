-- Quyền tối thiểu cho tài khoản ứng dụng (vai trò carbon_app). Chạy bằng tài khoản sở hữu CSDL, sau schema.sql.
-- Nếu mã backend bị khai thác, kẻ tấn công không DROP/ALTER được bảng và không xóa được nhật ký kiểm toán.
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM carbon_app;
GRANT USAGE ON SCHEMA public TO carbon_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO carbon_app;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO carbon_app;

-- Chỉ hai bảng cần xóa dòng: mã đăng nhập đã dùng, và khối tín chỉ đã hủy hết.
GRANT DELETE ON auth_nonces, units TO carbon_app;

-- Bản ghi đã thành lịch sử thì chỉ thêm và đọc.
REVOKE UPDATE ON audit_logs, chain_events, retirements, issuances, verifications, documents FROM carbon_app;
