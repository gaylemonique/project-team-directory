-- Reading stays public. Creating, editing, and deleting now requires a
-- signed-in, non-anonymous account. Any such account can edit every row, so
-- public sign-ups must be disabled in the project's Auth settings.

drop policy if exists "Allow public insert on team_members" on public.team_members;
drop policy if exists "Allow public update on team_members" on public.team_members;
drop policy if exists "Allow public delete on team_members" on public.team_members;
drop policy if exists "Allow public insert on project_categories" on public.project_categories;
drop policy if exists "Allow public update on project_categories" on public.project_categories;
drop policy if exists "Allow public delete on project_categories" on public.project_categories;
drop policy if exists "Public upload team member photos" on storage.objects;
drop policy if exists "Public update team member photos" on storage.objects;
drop policy if exists "Public delete team member photos" on storage.objects;

create policy "Signed-in users can insert team_members"
  on public.team_members for insert
  to authenticated
  with check ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can update team_members"
  on public.team_members for update
  to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true)
  with check ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can delete team_members"
  on public.team_members for delete
  to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can insert project_categories"
  on public.project_categories for insert
  to authenticated
  with check ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can update project_categories"
  on public.project_categories for update
  to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true)
  with check ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can delete project_categories"
  on public.project_categories for delete
  to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is not true);

create policy "Signed-in users can insert team member photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'team-member-photos'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true
  );

create policy "Signed-in users can update team member photos"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'team-member-photos'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true
  )
  with check (
    bucket_id = 'team-member-photos'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true
  );

create policy "Signed-in users can delete team member photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'team-member-photos'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true
  );
