# Lưu bảng lưu bút bằng Supabase

Không có Supabase, server lưu note vào `data/wall.json`. Trên Render gói miễn phí, file này mất sau mỗi lần cập nhật hoặc khởi động lại.
Có Supabase thì note được giữ mãi.

## 1. Tạo bảng (Supabase → SQL Editor → New query → dán → Run)

```sql
create table if not exists public.wall_notes (
  id     text primary key,
  by_id  integer,
  name   text not null,
  color  text,
  text   text not null check (char_length(text) <= 240),
  ts     bigint not null,
  paper  text,
  x      real,
  y      real,
  rot    smallint
);
create index if not exists wall_notes_ts on public.wall_notes (ts desc);
-- Bật RLS và KHÔNG tạo policy nào: người ngoài (khóa anon) không đọc/ghi được.
-- Chỉ server của game (dùng khóa bí mật) mới truy cập được.
alter table public.wall_notes enable row level security;
-- Dự án tạo với "Grant API access to new tables automatically" tắt: cấp quyền riêng cho khóa bí mật của server.
grant select, insert, delete on public.wall_notes to service_role;
```

## 2. Lấy 2 thông tin (Project Settings → API / API Keys)

- **Project URL**, ví dụ `https://abcdxyz.supabase.co`
- **Secret key** (`sb_secret_…`) hoặc khóa cũ **service_role**. Khóa này là bí mật: không đưa lên GitHub, không gửi cho ai.

## 3. Thêm vào Render (service tung-thien-study → Environment → Add environment variable)

| Key | Value |
|---|---|
| `SUPABASE_URL` | Project URL ở trên |
| `SUPABASE_SERVICE_KEY` | Secret key ở trên |

Bấm **Save, rebuild and deploy**. Trong mục Logs sẽ hiện dòng `Wall: … notes loaded from Supabase`.
