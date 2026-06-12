-- 003_mood_streaks.sql

ALTER TABLE public.profiles ADD COLUMN current_streak INT DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN last_checkin_date DATE;

-- Update streak on insert to mood_logs
CREATE OR REPLACE FUNCTION update_mood_streak() RETURNS TRIGGER AS $$
BEGIN
  -- If it's a new day since the last checkin (or if no checkin exists), increment the streak
  IF DATE(NEW.created_at) > COALESCE(
    (SELECT last_checkin_date FROM public.profiles WHERE id = NEW.user_id),
    '1970-01-01'::DATE
  ) THEN
    UPDATE public.profiles 
    SET current_streak = COALESCE(current_streak, 0) + 1, last_checkin_date = DATE(NEW.created_at)
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_mood_entry_insert
  AFTER INSERT ON public.mood_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_mood_streak();
