-- S3 exige correo verificado para ingresar. Los propietarios creados antes se dan de alta desde el servidor.
UPDATE "users" SET "email_verified" = true
WHERE "id" IN (SELECT "user_id" FROM "user_roles" WHERE "role_code" = 'owner');
