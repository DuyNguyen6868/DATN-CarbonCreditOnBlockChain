const { ethers } = require("ethers");
const { badRequest } = require("./errors");

/**
 * Kiểm tra đầu vào theo danh sách cho phép: đúng kiểu, đúng miền giá trị, đúng độ dài cột CSDL.
 * Mọi giá trị từ người dùng đi qua đây rồi mới vào câu SQL có tham số ($1, $2...).
 */

function requireFields(body, fields) {
  const missing = fields.filter((f) => body?.[f] === undefined || body[f] === null || body[f] === "");
  if (missing.length) throw badRequest(`Thiếu trường: ${missing.join(", ")}`);
}

/** Chuỗi hoặc null khi bỏ trống. Từ chối kiểu khác (mảng, object) và ký tự điều khiển, gồm cả NUL. */
function toText(value, field, max, { required = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (required) throw badRequest(`Thiếu trường: ${field}`);
    return null;
  }
  if (typeof value !== "string") throw badRequest(`${field} phải là chuỗi`);
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) throw badRequest(`${field} chứa ký tự không hợp lệ`);
  const text = value.trim();
  if (!text && required) throw badRequest(`Thiếu trường: ${field}`);
  if ([...text].length > max) throw badRequest(`${field} dài quá ${max} ký tự`);
  return text || null;
}

/** Mã dự án: chỉ ký tự ASCII thông dụng, tránh mã nhìn giống nhau nhưng khác ký tự (chữ Cyrillic, ký tự ẩn). */
function toProjectCode(value, field = "project_id") {
  if (typeof value !== "string" || !/^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,99}$/.test(value) || value !== value.trim())
    throw badRequest(`${field} chỉ gồm chữ không dấu, số, dấu cách và . _ / -, tối đa 100 ký tự`);
  return value;
}

function toAddress(value, field = "address") {
  if (typeof value !== "string" || !value.startsWith("0x") || !ethers.isAddress(value))
    throw badRequest(`${field} không phải địa chỉ ví hợp lệ`);
  return value.toLowerCase();
}

function toInt(value, field, min, max) {
  const ok = typeof value === "number" || (typeof value === "string" && /^\d{1,16}$/.test(value));
  const n = Number(value);
  if (!ok || !Number.isSafeInteger(n) || n < min || n > max)
    throw badRequest(min === 1 ? `${field} phải là số nguyên dương` : `${field} không hợp lệ`);
  return n;
}

const toPositiveInt = (value, field) => toInt(value, field, 1, Number.MAX_SAFE_INTEGER);
const toNonNegativeInt = (value, field) => toInt(value, field, 0, Number.MAX_SAFE_INTEGER);
/** Khóa kiểu INTEGER của PostgreSQL (id, token_id, certificate_id). */
const toId = (value, field = "id") => toInt(value, field, 0, 2147483647);
const toYear = (value, field = "vintage_year") => toInt(value, field, 2000, 2100);

function toHash(value, field) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(value))
    throw badRequest(`${field} phải là mã băm 32 byte (0x...)`);
  return value.toLowerCase();
}

function toEnum(value, field, allowed) {
  if (!allowed.includes(value)) throw badRequest(`${field} phải thuộc ${allowed.join(", ")}`);
  return value;
}

/** Ngày YYYY-MM-DD có thật trên lịch, hoặc null. */
function toDate(value, field) {
  if (value === undefined || value === null || value === "") return null;
  const d = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value)
    throw badRequest(`${field} không hợp lệ (YYYY-MM-DD)`);
  return value;
}

/** Địa chỉ web chỉ nhận http/https: chặn javascript:, data: được đặt vào thuộc tính href. */
function toHttpUrl(value, field, max = 500) {
  const text = toText(value, field, max);
  if (!text) return null;
  let url;
  try {
    url = new URL(text);
  } catch {
    throw badRequest(`${field} không phải địa chỉ web hợp lệ`);
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password)
    throw badRequest(`${field} phải bắt đầu bằng http:// hoặc https://`);
  if (url.href.length > max) throw badRequest(`${field} dài quá ${max} ký tự`);
  return url.href;
}

/** Danh sách con trong body (địa điểm, bên liên quan): phải là mảng object, có giới hạn số phần tử. */
function toList(value, field, max = 20) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((x) => typeof x !== "object" || x === null || Array.isArray(x)))
    throw badRequest(`${field} phải là danh sách`);
  if (value.length > max) throw badRequest(`${field} có tối đa ${max} mục`);
  return value;
}

module.exports = {
  requireFields,
  toText,
  toProjectCode,
  toAddress,
  toPositiveInt,
  toNonNegativeInt,
  toId,
  toYear,
  toHash,
  toEnum,
  toDate,
  toHttpUrl,
  toList,
};
