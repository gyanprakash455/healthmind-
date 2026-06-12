insert into public.institutions (id, name, slug)
values ('11111111-1111-1111-1111-111111111111', 'Northfield University', 'northfield')
on conflict (id) do nothing;

insert into public.institution_settings (institution_id, brand_name, crisis_banner_text, crisis_phone)
values (
  '11111111-1111-1111-1111-111111111111',
  'MindCampus at Northfield',
  'If someone is in immediate danger, contact local emergency services or a crisis line now.',
  '988'
)
on conflict do nothing;

insert into public.resource_categories (institution_id, name)
values
  ('11111111-1111-1111-1111-111111111111', 'Anxiety'),
  ('11111111-1111-1111-1111-111111111111', 'Burnout'),
  ('11111111-1111-1111-1111-111111111111', 'Crisis support')
on conflict do nothing;

insert into public.resources (institution_id, title, summary, body, is_public)
values
  ('11111111-1111-1111-1111-111111111111', 'Managing exam pressure', 'A practical guide for intense academic weeks.', 'Start by separating urgent tasks from loud tasks. Then pick one action for the next hour.', true),
  ('11111111-1111-1111-1111-111111111111', 'Grounding when anxiety spikes', 'A short technique for returning to the present.', 'Name five things you can see, four you can feel, three you can hear, two you can smell, and one you can taste.', true)
on conflict do nothing;
