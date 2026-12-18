-- Applied to the live Supabase project. Kept here so the schema can be reviewed.
-- Ordinary users can insert a pending request, then only read their own rows.
-- Staff alone can change request status.

drop policy if exists request_own_update on public.service_requests;
create policy request_staff_update on public.service_requests
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create or replace function public.notice_partnership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_notices (kind, title, detail)
  values ('partnership', 'New partnership proposal', new.company_name || ' submitted a partnership proposal.');
  if new.document_path is not null then
    insert into public.admin_notices (kind, title, detail)
    values ('document', 'Partner document added', new.company_name || ' attached a supporting document.');
  end if;
  return new;
end;
$$;

create or replace function public.notice_contact()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_notices (kind, title, detail)
  values ('contact', 'New contact message', new.name || ' sent a contact message.');
  return new;
end;
$$;

create or replace function public.notice_support()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_notices (kind, title, detail)
  values ('support', 'New support note', 'A signed-in user sent a support note.');
  return new;
end;
$$;

create or replace function public.notice_request()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_notices (kind, title, detail)
  values ('request', 'New service request', 'A signed-in user sent a ' || new.kind || ' request.');
  return new;
end;
$$;

drop trigger if exists contact_notice on public.contact_messages;
create trigger contact_notice after insert on public.contact_messages
  for each row execute function public.notice_contact();

drop trigger if exists support_notice on public.support_enquiries;
create trigger support_notice after insert on public.support_enquiries
  for each row execute function public.notice_support();

drop trigger if exists request_notice on public.service_requests;
create trigger request_notice after insert on public.service_requests
  for each row execute function public.notice_request();

revoke all on function public.notice_partnership() from public, anon, authenticated;
revoke all on function public.notice_contact() from public, anon, authenticated;
revoke all on function public.notice_support() from public, anon, authenticated;
revoke all on function public.notice_request() from public, anon, authenticated;
revoke all on function public.notice_meeting() from public, anon, authenticated;
revoke all on function public.notice_partnership_change() from public, anon, authenticated;
