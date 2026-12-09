-- 전자서명 링크에서 디자인확인서와 함께 원본 시안도 보이게 (2026-12-09)
-- 서명 요청 때 디자인확인서에 들어간 시안 사진(images_data main·subs)을 sign-docs/<…>/draft_N.* 로 올리고 경로를 남김
alter table public.sign_requests add column if not exists draft_paths jsonb not null default '[]'::jsonb;
