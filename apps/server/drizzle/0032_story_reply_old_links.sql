-- Раньше уведомление «ответил(а) на вашу историю» вело в профиль автора, теперь — в переписку с ответом.
-- Старые записи (ссылка не на переписку) открывали бы не ту страницу — убираем их.
DELETE FROM "notifications"
WHERE "type" = 'story_reply'
  AND ("target_id" IS NULL OR "target_id" NOT IN (SELECT "id" FROM "dm_conversations"));
