ALTER TABLE "site_settings"
    ADD CONSTRAINT "site_settings_key_global_check" CHECK ("key" = 'global');
