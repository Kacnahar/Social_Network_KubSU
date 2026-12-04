-- Поиск людей по части имени и никнейма (индексы в 0018). На обычном PostgreSQL расширение встроено, во встроенной базе разработки его подключает db/client.ts
CREATE EXTENSION IF NOT EXISTS pg_trgm;
