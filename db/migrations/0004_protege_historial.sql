-- El historial solo crece: la aplicación no puede reescribirlo. price_history sí cierra filas (valid_to).
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tomalope_app') THEN
    REVOKE UPDATE, DELETE ON stock_movements FROM tomalope_app;
    REVOKE DELETE ON price_history FROM tomalope_app;
  END IF;
END $$;
