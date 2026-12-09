-- 090: 디자인확인서 전자서명 (2026-12-09)
-- 직원이 '✍️ 서명 요청' → 그 순간의 문서 그림(original.jpg)과 지문(doc_hash)을 저장하고 고객용 링크(token)를 만듦
-- 고객은 s.html#<token> 에서 로그인 없이 보고 서명하거나 수정 요청 → 맥미니 엣지 함수 sign 이 처리(서비스 키)
-- 브라우저(anon)는 이 표를 못 읽음. 직원(authenticated)은 회사 스코프로 읽고 만들고 취소함
-- 서명되면: 국내 프로젝트 '디자인확인서 컨펌' 자동 체크(전자서명·서명한 날) + 상담 기록
-- 문서를 고치면(confirmations 저장): 아직 서명 안 된 요청은 void → 고객 화면에 '문서가 수정됨'

create table if not exists sign_requests (
    id               bigserial primary key,
    company_id       bigint not null references companies(id),
    token            text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
    doc_type         text not null default 'dc' check (doc_type in ('dc')),
    doc_number       text not null,
    title            text not null default '',          -- '업체 · 품목'
    client_name      text not null default '',
    contact_name     text not null default '',          -- 서명 이름 칸 기본값
    inquiry_id       bigint references inquiries(id) on delete set null,
    doc_image_path   text not null,                     -- sign-docs/<company>/<요청키>/original.jpg
    doc_hash         text not null,                     -- original.jpg SHA-256 (hex)
    sign_box         jsonb not null default '{}'::jsonb, -- 문서 그림 안 '확인 서명' 칸 위치 {x,y,w,h} (0~1 비율)
    status           text not null default 'pending' check (status in ('pending', 'signed', 'change_requested', 'void', 'cancelled')),
    created_by       text not null default '',
    created_at       timestamptz not null default now(),
    expires_at       timestamptz not null default now() + interval '30 days',
    viewed_at        timestamptz,
    view_count       int not null default 0,
    signer_name      text,
    signer_method    text check (signer_method in ('draw', 'stamp', 'type')),
    signature_path   text,
    signature_hash   text,
    signed_at        timestamptz,
    signed_ip        text,
    signed_ua        text,
    signed_path      text,                              -- 서명이 들어간 최종본(직원 화면이 처음 열 때 만들어 저장)
    change_note      text,
    change_at        timestamptz,
    closed_by        text                               -- 취소한 직원
);
create index if not exists sign_requests_doc_idx on sign_requests (company_id, doc_number, created_at desc);

alter table sign_requests enable row level security;
drop trigger if exists set_company_id on sign_requests;
create trigger set_company_id before insert on sign_requests for each row execute function set_company_id();
drop policy if exists sign_requests_company on sign_requests;
create policy sign_requests_company on sign_requests for all to authenticated
    using (company_id = current_company_id()) with check (company_id = current_company_id());
grant select, insert, update on sign_requests to authenticated;
grant usage, select on sequence sign_requests_id_seq to authenticated;
revoke all on sign_requests from anon;

do $$ begin
    alter publication supabase_realtime add table sign_requests;
exception when duplicate_object then null; end $$;

-- 비공개 버킷: <company_id>/<요청키>/original.jpg · signature.png · signed.jpg
insert into storage.buckets (id, name, public) values ('sign-docs', 'sign-docs', false)
on conflict (id) do nothing;
drop policy if exists sign_docs_obj_read on storage.objects;
create policy sign_docs_obj_read on storage.objects for select to authenticated
    using (bucket_id = 'sign-docs' and (storage.foldername(name))[1] = current_company_id()::text);
drop policy if exists sign_docs_obj_insert on storage.objects;
create policy sign_docs_obj_insert on storage.objects for insert to authenticated
    with check (bucket_id = 'sign-docs' and (storage.foldername(name))[1] = current_company_id()::text);
-- 수정·삭제는 막음 (서명 증거 보존). 서비스 키(엣지 함수)는 RLS를 안 탐

-- 문서를 다시 저장하면 아직 서명 안 된 요청은 무효
create or replace function sign_requests_void_on_doc_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare r record;
begin
    r := coalesce(new, old);
    if tg_op = 'UPDATE' and new is not distinct from old then return new; end if;
    update sign_requests set status = 'void'
     where company_id = r.company_id and doc_number = r.doc_number and status = 'pending';
    return coalesce(new, old);
end $$;
drop trigger if exists trg_sign_void_on_doc_change on confirmations;
create trigger trg_sign_void_on_doc_change after insert or update or delete on confirmations
    for each row execute function sign_requests_void_on_doc_change();

-- 서명 완료 / 수정 요청 → 국내 프로젝트 컨펌 체크 + 상담 기록
create or replace function sign_requests_on_status() returns trigger
language plpgsql security definer set search_path = public as $$
declare
    d date := (coalesce(new.signed_at, now()) at time zone 'Asia/Seoul')::date;
    inq bigint;
begin
    if new.status is not distinct from old.status then return new; end if;

    -- 이 문서와 연결된 상담 (요청에 적힌 것 → 없으면 국내 프로젝트를 따라)
    inq := new.inquiry_id;
    if inq is null then
        select p.inquiry_id into inq from projects_domestic p
         where p.company_id = new.company_id and p.source_doc_number = new.doc_number and p.inquiry_id is not null
         limit 1;
    end if;

    if new.status = 'signed' then
        -- 체크는 checks jsonb의 design (check_dates는 기존 트리거가 찍음 → 상담 기록·단계도 기존 규칙대로)
        update projects_domestic
           set checks = coalesce(checks, '{}'::jsonb) || jsonb_build_object('design', true),
               design_confirm_channel = '전자서명',
               design_confirm_date = d
         where company_id = new.company_id and source_doc_number = new.doc_number
           and coalesce((checks->>'design')::boolean, false) = false;
        if inq is not null then
            insert into inquiry_logs (inquiry_id, company_id, direction, channel, body, author)
            values (inq, new.company_id, 'in', '전자서명',
                    '✍️ 디자인확인서 전자서명 완료' || E'\n' || '서명자 ' || coalesce(new.signer_name, '') ||
                    ' · ' || to_char(new.signed_at at time zone 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') || ' · 문서 ' || new.doc_number,
                    coalesce(new.signer_name, ''));
        end if;
    elsif new.status = 'change_requested' and inq is not null then
        insert into inquiry_logs (inquiry_id, company_id, direction, channel, body, author)
        values (inq, new.company_id, 'in', '전자서명',
                '✏️ 디자인확인서 수정 요청 (서명 링크에서)' || E'\n' || coalesce(new.change_note, ''),
                coalesce(new.contact_name, ''));
    end if;
    return new;
end $$;
drop trigger if exists trg_sign_requests_on_status on sign_requests;
create trigger trg_sign_requests_on_status after update of status on sign_requests
    for each row execute function sign_requests_on_status();

-- 보내기 양식에 '서명 요청'(sign) 추가 — 첨부 없이 {서명링크}
alter table send_templates drop constraint if exists send_templates_doc_type_check;
alter table send_templates add constraint send_templates_doc_type_check check (doc_type in ('quote', 'dc', 'wr', 'pre', 'msg', 'sig', 'sign'));

notify pgrst, 'reload schema';

-- ROLLBACK
--   drop trigger if exists trg_sign_void_on_doc_change on confirmations;
--   drop function if exists sign_requests_void_on_doc_change();
--   drop table if exists sign_requests;
--   drop policy if exists sign_docs_obj_read on storage.objects; drop policy if exists sign_docs_obj_insert on storage.objects;
--   delete from storage.buckets where id = 'sign-docs';   -- 파일을 먼저 비워야 함
