const path = require("path");
const { badRequest } = require("./errors");

const startsWith = (buf, bytes) => buf.subarray(0, bytes.length).equals(Buffer.from(bytes));
const office = (dir) => (b) =>
  startsWith(b, [0x50, 0x4b, 0x03, 0x04]) && b.includes("[Content_Types].xml") && b.includes(dir) && !b.includes("vbaProject.bin");

// Loại tệp được nhận: phần mở rộng phải khớp với nội dung thật (magic byte), không tin Content-Type do khách gửi.
const TYPES = {
  ".pdf": (b) => startsWith(b, Buffer.from("%PDF-")),
  ".png": (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  ".jpg": (b) => startsWith(b, [0xff, 0xd8, 0xff]),
  ".docx": office("word/"),
  ".xlsx": office("xl/"),
};

/** Kiểm tra tệp tải lên, trả về {ext, name}: phần mở rộng chuẩn và tên hiển thị đã làm sạch. */
function inspectFile(file) {
  // Chỉ lấy phần tên, bỏ đường dẫn kiểu ../../ và cả dấu \ của Windows; bỏ ký tự điều khiển, ký tự đảo chiều chữ
  const base = path.posix.basename(String(file.originalname || "").replace(/\\/g, "/"));
  // eslint-disable-next-line no-control-regex
  const clean = base.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  const rawExt = path.extname(clean).toLowerCase();
  const ext = rawExt === ".jpeg" ? ".jpg" : rawExt;
  if (!Object.hasOwn(TYPES, ext) || !TYPES[ext](file.buffer))
    throw badRequest("Chỉ nhận tệp PDF, PNG, JPG, DOCX, XLSX có nội dung đúng định dạng");
  const stem = [...clean.slice(0, clean.length - rawExt.length)].slice(0, 200).join("") || "tai-lieu";
  return { ext, name: `${stem}${rawExt}` };
}

module.exports = { inspectFile };
