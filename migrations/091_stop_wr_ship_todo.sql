-- 091: 작업요청서 납기일 → '출고 확인하기' 할 일 자동 생성 중지 (2026-12-09 현호님 요청 — 잘 안 쓰게 됨)
-- migration 054 트리거를 끔. 함수는 남겨 두므로 다시 켜려면:
--   alter table public.confirmations enable trigger trg_confirmations_wr_ship_todo;
-- 이미 만들어진 할 일은 그대로 둠
alter table public.confirmations disable trigger trg_confirmations_wr_ship_todo;
