update storage.buckets
set public = false
where id = 'food-images';

drop policy if exists "food_images_read_public" on storage.objects;
drop policy if exists "food_images_read_own" on storage.objects;

create policy "food_images_read_own"
  on storage.objects for select
  using (
    bucket_id = 'food-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
