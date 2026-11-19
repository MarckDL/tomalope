-- Identidades y contraseñas exclusivas de la base sintética local y CI.
CREATE ROLE tomalope_migrator LOGIN PASSWORD 'tomalope_local_migrator';
CREATE ROLE tomalope_app LOGIN PASSWORD 'tomalope_local_app';

ALTER DATABASE tomalope OWNER TO tomalope_migrator;
REVOKE ALL ON DATABASE tomalope FROM PUBLIC;
GRANT CONNECT ON DATABASE tomalope TO tomalope_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO tomalope_app;
ALTER DEFAULT PRIVILEGES FOR ROLE tomalope_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO tomalope_app;
