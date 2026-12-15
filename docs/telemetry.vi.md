# Đo đếm: lệnh cài gửi gì

[← README](../README.vi.md) · [English](telemetry.md)

## Lệnh cài gửi gì — và cách tắt

Sau khi cài xong, `nextcore-install`, `nextcore-starter` và `nextcore` (`all` / `update`) gửi **một GET ẩn danh** tới `api.nextcoreops.com` để người duy trì biết skill đến được những agent và hệ điều hành nào (GitHub không có số lượt cài và chỉ giữ 14 ngày traffic):

```
GET https://api.nextcoreops.com/api/skills/ping?c=install&v=1.18.2&a=claude&o=linux
```

- **Có gửi:** lệnh (`install` · `starter` · `all` · `update`), phiên bản nextcore-skills, giá trị `--agent`, hệ điều hành (`win32` · `darwin` · `linux`). Không gì khác.
- **Không gửi, không lưu:** địa chỉ IP, mã máy, tên người dùng/dự án, đường dẫn tệp, dữ liệu git, biến môi trường. Máy chủ chỉ giữ một bộ đếm theo ngày cho bốn giá trị đó; địa chỉ ping không ghi vào access log của máy chủ web.
- **Cách tắt:** `NEXTCORE_TELEMETRY=0` hoặc `DO_NOT_TRACK=1` — khi đó không gửi gì (có test). Không bao giờ gửi khi `--dry-run`, và `nextcore measure` không gửi gì. Lỗi mạng im lặng, quá 1,5 giây thì bỏ.
- Mỗi lần có gửi, lệnh in một dòng báo. Mã: [`cli/telemetry.mjs`](../cli/telemetry.mjs).
