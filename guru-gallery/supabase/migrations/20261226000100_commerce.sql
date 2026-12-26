create table if not exists public.artworks (
  id text primary key,
  title text not null,
  price_paise integer not null check (price_paise = 600000),
  is_sold boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.artworks (id, title, price_paise) values
  ('red-pagoda', 'The Red Pagoda', 600000),
  ('old-town', 'A Street in Old Town', 600000),
  ('blue-below', 'Blue, Below', 600000),
  ('after-the-rain', 'After the Rain', 600000),
  ('golden-hour', 'Where the Light Falls', 600000),
  ('blue-coast', 'A Blue Coast', 600000),
  ('red-sails', 'Red Sails, Quiet Sea', 600000)
on conflict (id) do update set title = excluded.title, price_paise = excluded.price_paise;

create table if not exists public.checkout_orders (
  id uuid primary key default gen_random_uuid(),
  razorpay_order_id text unique,
  payment_id text unique,
  amount_paise integer not null,
  currency text not null default 'INR',
  item_ids text[] not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  shipping_address jsonb not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'cancelled', 'expired', 'needs_refund')),
  reservation_expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.artwork_reservations (
  work_id text primary key references public.artworks(id),
  order_id uuid not null references public.checkout_orders(id) on delete cascade,
  expires_at timestamptz not null
);

alter table public.artworks enable row level security;
alter table public.checkout_orders enable row level security;
alter table public.artwork_reservations enable row level security;

create or replace function public.start_checkout_order(p_buyer jsonb, p_work_ids text[])
returns table(order_id uuid, amount_paise integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_id uuid;
  work_count integer;
  work_total integer;
  expiry timestamptz := now() + interval '15 minutes';
begin
  if p_work_ids is null or cardinality(p_work_ids) < 1 or cardinality(p_work_ids) > 7 then
    raise exception 'Invalid selection';
  end if;
  if (select count(distinct work_id) from unnest(p_work_ids) as selected(work_id)) <> cardinality(p_work_ids) then
    raise exception 'Duplicate selection';
  end if;

  delete from artwork_reservations where expires_at <= now();
  update checkout_orders set status = 'expired', updated_at = now()
    where status = 'pending' and reservation_expires_at <= now();

  perform 1 from artworks where id = any(p_work_ids) order by id for update;
  select count(*), coalesce(sum(price_paise), 0)::integer
    into work_count, work_total from artworks where id = any(p_work_ids);
  if work_count <> cardinality(p_work_ids) then raise exception 'Unknown painting'; end if;
  if exists (select 1 from artworks where id = any(p_work_ids) and is_sold) then
    raise exception 'Painting already sold';
  end if;
  if exists (select 1 from artwork_reservations where work_id = any(p_work_ids)) then
    raise exception 'Painting reserved';
  end if;

  new_id := gen_random_uuid();
  insert into checkout_orders (
    id, amount_paise, item_ids, buyer_name, buyer_email, buyer_phone,
    shipping_address, reservation_expires_at
  ) values (
    new_id, work_total + 65000, p_work_ids,
    trim(p_buyer->>'name'), lower(trim(p_buyer->>'email')),
    regexp_replace(p_buyer->>'phone', '[^0-9]', '', 'g'),
    jsonb_build_object(
      'line1', trim(p_buyer->>'addressLine1'),
      'line2', coalesce(trim(p_buyer->>'addressLine2'), ''),
      'city', trim(p_buyer->>'city'),
      'state', trim(p_buyer->>'state'),
      'pincode', trim(p_buyer->>'pincode'),
      'country', 'IN'
    ), expiry
  );
  insert into artwork_reservations(work_id, order_id, expires_at)
    select unnest(p_work_ids), new_id, expiry;
  return query select new_id, work_total + 65000;
end;
$$;

create or replace function public.cancel_checkout_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update checkout_orders set status = 'cancelled', updated_at = now()
    where id = p_order_id and status = 'pending';
  delete from artwork_reservations where order_id = p_order_id;
end;
$$;

create or replace function public.finalize_checkout_order(
  p_razorpay_order_id text,
  p_payment_id text,
  p_amount_paise integer,
  p_currency text
)
returns table(result text)
language plpgsql
security definer
set search_path = public
as $$
declare
  order_row checkout_orders%rowtype;
  reserved_count integer;
  sold_count integer;
begin
  select * into order_row from checkout_orders
    where razorpay_order_id = p_razorpay_order_id for update;
  if not found then raise exception 'Unknown payment order'; end if;
  if order_row.status = 'paid' then return query select 'paid'; return; end if;
  perform 1 from artworks where id = any(order_row.item_ids) order by id for update;
  if p_amount_paise <> order_row.amount_paise or p_currency <> order_row.currency then
    update checkout_orders set status = 'needs_refund', payment_id = p_payment_id, updated_at = now()
      where id = order_row.id;
    return query select 'needs_refund'; return;
  end if;

  select count(*) into reserved_count from artwork_reservations
    where order_id = order_row.id and expires_at > now();
  select count(*) into sold_count from artworks
    where id = any(order_row.item_ids) and is_sold;
  if reserved_count <> cardinality(order_row.item_ids) or sold_count > 0 then
    update checkout_orders set status = 'needs_refund', payment_id = p_payment_id, updated_at = now()
      where id = order_row.id;
    return query select 'needs_refund'; return;
  end if;

  update artworks set is_sold = true, updated_at = now() where id = any(order_row.item_ids);
  delete from artwork_reservations where order_id = order_row.id;
  update checkout_orders set status = 'paid', payment_id = p_payment_id, updated_at = now()
    where id = order_row.id;
  return query select 'paid';
end;
$$;

revoke all on function public.start_checkout_order(jsonb, text[]) from public, anon, authenticated;
revoke all on function public.cancel_checkout_order(uuid) from public, anon, authenticated;
revoke all on function public.finalize_checkout_order(text, text, integer, text) from public, anon, authenticated;
grant execute on function public.start_checkout_order(jsonb, text[]) to service_role;
grant execute on function public.cancel_checkout_order(uuid) to service_role;
grant execute on function public.finalize_checkout_order(text, text, integer, text) to service_role;
