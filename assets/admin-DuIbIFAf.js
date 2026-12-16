import{n as e}from"./index-CdfIObHf.js";import{r as t}from"./sea-logo-color-CrWxsWXE.js";import{a as n,i as r}from"./types-S3uZI4nr.js";var i=t(`eye`,[[`path`,{d:`M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0`,key:`1nclc0`}],[`circle`,{cx:`12`,cy:`12`,r:`3`,key:`1v7zrd`}]]),a=`adsteamvja@gmail.com`,o=[`super_admin`,`admin`,`manager`,`viewer`,`user`],s=[`new`,`in_review`,`contacted`,`archived`],c=[`new`,`shortlisted`,`interviewing`,`rejected`,`archived`],l={new:`New`,in_review:`In Review`,contacted:`Contacted`,archived:`Archived`},u={new:`New`,shortlisted:`Shortlisted`,interviewing:`Interviewing`,rejected:`Rejected`,archived:`Archived`},d={super_admin:`Super Admin`,admin:`Admin`,manager:`Manager`,viewer:`Viewer`,user:`Verified User`},f=r({email:n().trim().email(`Enter a valid email address.`),password:n().min(6,`Password must be at least 6 characters.`)}),p=r({email:n().trim().email(`Enter a valid email address.`),password:n().min(8,`Password must be at least 8 characters.`),confirmPassword:n().min(8,`Confirm your password.`)}).refine(e=>e.password===e.confirmPassword,{message:`Passwords do not match.`,path:[`confirmPassword`]}),m=r({password:n().min(8,`Password must be at least 8 characters.`),confirmPassword:n().min(8,`Confirm your new password.`)}).refine(e=>e.password===e.confirmPassword,{message:`Passwords do not match.`,path:[`confirmPassword`]});function h(){return e}function g(e){if(typeof window>`u`)return;let t=`/`.endsWith(`/`)?`/`:`//`,n=e.replace(/^\/+/,``);return`${window.location.origin}${t}${n}`}function _(e){return!!(e&&e.trim().toLowerCase()===`adsteamvja@gmail.com`)}function v(e){if(!e)return!1;let t=e.code??``,n=(e.message??``).toLowerCase();return t===`42P01`||t===`PGRST205`||n.includes(`could not find the table`)||n.includes(`does not exist`)||n.includes(`schema cache`)}function y(e){if(!e)return null;let t=e.trim();if(!t)return null;let n=/^https?:\/\//i.test(t)?t:`https://${t}`;try{let e=new URL(n);return e.protocol===`http:`||e.protocol===`https:`?e.toString():null}catch{return null}}async function b(){let{data:t,error:n}=await e.auth.getUser();if(n||!t?.user?.email)return null;let r=t.user,i=r.email??``;if(`email_confirmed_at`in r&&!r.email_confirmed_at)return null;let a=_(i)?`super_admin`:`user`,s=await h().from(`user_roles`).select(`role`).eq(`user_id`,r.id).maybeSingle();if(s.error&&v(s.error))return{userId:r.id,email:i,role:a,schemaReady:!1};let c=s.data?.role;return typeof c==`string`&&o.includes(c)?{userId:r.id,email:i,role:c,schemaReady:!0}:{userId:r.id,email:i,role:a,schemaReady:!s.error}}async function x(t,n){let{data:r,error:i}=await e.auth.signInWithPassword({email:t.trim(),password:n});if(i||!r.user)throw Error(i?.message??`Invalid email or password.`);if(`email_confirmed_at`in r.user&&!r.user.email_confirmed_at)throw await e.auth.signOut(),Error(`Please verify your email address before signing in.`);let a=await b();if(!a)throw await e.auth.signOut(),Error(`Unable to verify authenticated session.`);return a}async function S(t,n){let r=t.trim().toLowerCase(),i=g(`admin`),{data:a,error:o}=await e.auth.signUp({email:r,password:n,options:{...i?{emailRedirectTo:i}:{}}});if(o)throw Error(o.message);if(!a.user)throw Error(`Unable to create account. Please try again.`);if(Array.isArray(a.user.identities)&&a.user.identities.length===0)throw Error(`An account with this email already exists. Try signing in or resetting your password.`);if(a.session&&(!(`email_confirmed_at`in a.user)||a.user.email_confirmed_at)){let e=await b();if(e)return{email:r,needsEmailVerification:!1,session:e}}return{email:r,needsEmailVerification:!0,session:null}}async function C(t){let n=g(`admin`),{error:r}=await e.auth.resend({type:`signup`,email:t.trim().toLowerCase(),...n?{options:{emailRedirectTo:n}}:{}});if(r)throw Error(r.message)}async function w(t){let n=g(`reset-password`),{error:r}=await e.auth.resetPasswordForEmail(t.trim(),{...n?{redirectTo:n}:{}});if(r)throw Error(r.message)}async function T(t){let{error:n}=await e.auth.updateUser({password:t});if(n)throw Error(n.message)}async function E(){await e.auth.signOut()}async function D(){let e=await h().from(`contact_enquiries`).select(`*`).order(`created_at`,{ascending:!1});if(e.error){if(v(e.error))return{items:[],missingTable:!0};throw Error(e.error.message??`Failed to load contact enquiries.`)}return{items:e.data??[],missingTable:!1}}async function O(e,t){let n=await h().from(`contact_enquiries`).update({...t,updated_at:new Date().toISOString()}).eq(`id`,e).select(`id`).maybeSingle();if(n.error)throw Error(n.error.message??`Failed to update contact enquiry.`)}async function k(e){let t=await h().from(`contact_enquiries`).delete().eq(`id`,e).select(`id`).maybeSingle();if(t.error)throw Error(t.error.message??`Failed to delete contact enquiry.`)}async function A(){let e=await h().from(`career_applications`).select(`*`).order(`created_at`,{ascending:!1});if(e.error){if(v(e.error))return{items:[],missingTable:!0};throw Error(e.error.message??`Failed to load career applications.`)}return{items:e.data??[],missingTable:!1}}async function j(e,t){let n=await h().from(`career_applications`).update({...t,updated_at:new Date().toISOString()}).eq(`id`,e).select(`id`).maybeSingle();if(n.error)throw Error(n.error.message??`Failed to update career application.`)}async function M(e){let t=await h().from(`career_applications`).delete().eq(`id`,e).select(`id`).maybeSingle();if(t.error)throw Error(t.error.message??`Failed to delete career application.`)}async function N(t){let{data:n,error:r}=await e.storage.from(`resumes`).createSignedUrl(t,120);if(r||!n?.signedUrl)throw Error(r?.message??`Unable to generate resume download link.`);return n.signedUrl}var P=`-- Run in Lovable Cloud SQL Editor to enable persistent submissions & admin roles
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('super_admin', 'admin', 'manager', 'viewer', 'user')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  location text not null,
  project_type text not null,
  budget text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_review', 'contacted', 'archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  current_location text not null,
  role_id text not null,
  role_title text not null,
  experience text not null,
  portfolio_url text not null default '',
  resume_file_name text not null,
  resume_file_size integer not null,
  resume_path text,
  role_thought text,
  philosophy_note text,
  status text not null default 'new' check (status in ('new', 'shortlisted', 'interviewing', 'rejected', 'archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.user_roles enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.career_applications enable row level security;

grant select on public.user_roles to authenticated;
grant insert on public.contact_enquiries to anon, authenticated;
grant select, update, delete on public.contact_enquiries to authenticated;
grant insert on public.career_applications to anon, authenticated;
grant select, update, delete on public.career_applications to authenticated;

create policy "read own role" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "public insert enquiries" on public.contact_enquiries for insert to anon, authenticated with check (true);
create policy "admin manage enquiries" on public.contact_enquiries for all to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);
create policy "public insert applications" on public.career_applications for insert to anon, authenticated with check (true);
create policy "admin manage applications" on public.career_applications for all to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false) on conflict (id) do nothing;
create policy "public upload resumes" on storage.objects for insert to anon, authenticated with check (bucket_id = 'resumes');
create policy "admin read resumes" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (select auth.uid()) is not null);

-- Assign Super Admin once ${a} signs up in Lovable Cloud Authentication:
insert into public.user_roles (user_id, email, role)
select id, email, 'super_admin' from auth.users where lower(email) = lower('${a}')
on conflict (user_id) do update set role = 'super_admin';`;export{T as C,i as E,S,O as T,C as _,s as a,x as b,f as c,k as d,A as f,w as g,N as h,u as i,p as l,b as m,P as n,l as o,D as p,c as r,a as s,d as t,M as u,m as v,j as w,E as x,y};