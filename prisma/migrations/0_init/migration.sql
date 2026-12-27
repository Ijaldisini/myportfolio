-- Baseline of the live public application schema (PostgreSQL 17.6).
-- Requires an existing public schema and PostgreSQL core gen_random_uuid().
-- Supabase-managed schemas, extensions, ownership and grants are provisioned separately.

CREATE TYPE public.project_status AS ENUM (
    'Completed',
    'In Progress',
    'On Hold'
);

CREATE TABLE public.about (
    id uuid NOT NULL,
    full_name text NOT NULL,
    headline text NOT NULL,
    bio text NOT NULL,
    profile_image_url text NOT NULL,
    location text,
    email text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.admin_users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    supabase_user_id uuid NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.certificates (
    id uuid NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    issuer text NOT NULL,
    issue_date date NOT NULL,
    certificate_image_url text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.cv (
    id uuid NOT NULL,
    file_name text NOT NULL,
    file_url text NOT NULL,
    file_size bigint NOT NULL,
    uploaded_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.experience (
    id uuid NOT NULL,
    title text NOT NULL,
    company text NOT NULL,
    employment_type text,
    location text,
    start_date date NOT NULL,
    end_date date,
    is_current boolean DEFAULT false NOT NULL,
    description text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.hero (
    id uuid NOT NULL,
    title text NOT NULL,
    subtitle text,
    description text NOT NULL,
    github_url text NOT NULL,
    linkedin_url text NOT NULL,
    instagram_url text NOT NULL,
    primary_cta text NOT NULL,
    secondary_cta text NOT NULL,
    hero_image_url text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.project_categories (
    id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.project_images (
    id uuid NOT NULL,
    project_id uuid NOT NULL,
    image_url text NOT NULL,
    caption text,
    display_order integer NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.project_tech_stacks (
    "projectId" uuid NOT NULL,
    tech_stack_id uuid NOT NULL
);

CREATE TABLE public.projects (
    id uuid NOT NULL,
    category_id uuid NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    short_description text NOT NULL,
    full_description text NOT NULL,
    thumbnail_url text NOT NULL,
    github_url text,
    demo_url text,
    architecture text NOT NULL,
    role text NOT NULL,
    status public.project_status NOT NULL,
    lessons_learned text NOT NULL,
    start_date date NOT NULL,
    end_date date,
    is_featured boolean DEFAULT false NOT NULL,
    "displayOrder" integer DEFAULT 0 NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.skill_categories (
    id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.skills (
    id uuid NOT NULL,
    category_id uuid NOT NULL,
    name text NOT NULL,
    icon_name text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.tech_stack_categories (
    id uuid NOT NULL,
    name text NOT NULL,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

CREATE TABLE public.tech_stacks (
    id uuid NOT NULL,
    category_id uuid NOT NULL,
    name text NOT NULL,
    icon_name text,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);

ALTER TABLE ONLY public.about
    ADD CONSTRAINT about_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cv
    ADD CONSTRAINT cv_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.experience
    ADD CONSTRAINT experience_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.hero
    ADD CONSTRAINT hero_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.project_categories
    ADD CONSTRAINT project_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.project_images
    ADD CONSTRAINT project_images_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.project_tech_stacks
    ADD CONSTRAINT project_tech_stacks_pkey PRIMARY KEY ("projectId", tech_stack_id);

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.skill_categories
    ADD CONSTRAINT skill_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.skills
    ADD CONSTRAINT skills_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.tech_stack_categories
    ADD CONSTRAINT tech_stack_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.tech_stacks
    ADD CONSTRAINT tech_stacks_pkey PRIMARY KEY (id);

CREATE UNIQUE INDEX admin_users_email_key ON public.admin_users USING btree (email);

CREATE UNIQUE INDEX admin_users_supabase_user_id_key ON public.admin_users USING btree (supabase_user_id);

CREATE INDEX certificates_issue_date_idx ON public.certificates USING btree (issue_date);

CREATE UNIQUE INDEX certificates_slug_key ON public.certificates USING btree (slug);

CREATE INDEX cv_uploaded_at_idx ON public.cv USING btree (uploaded_at);

CREATE INDEX experience_is_current_idx ON public.experience USING btree (is_current);

CREATE INDEX experience_start_date_idx ON public.experience USING btree (start_date);

CREATE UNIQUE INDEX project_categories_name_key ON public.project_categories USING btree (name);

CREATE INDEX project_images_project_id_display_order_idx ON public.project_images USING btree (project_id, display_order);

CREATE INDEX project_images_project_id_idx ON public.project_images USING btree (project_id);

CREATE INDEX projects_category_id_idx ON public.projects USING btree (category_id);

CREATE INDEX "projects_displayOrder_idx" ON public.projects USING btree ("displayOrder");

CREATE INDEX projects_is_featured_idx ON public.projects USING btree (is_featured);

CREATE UNIQUE INDEX projects_slug_key ON public.projects USING btree (slug);

CREATE INDEX projects_start_date_idx ON public.projects USING btree (start_date);

CREATE INDEX projects_status_idx ON public.projects USING btree (status);

CREATE UNIQUE INDEX skill_categories_name_key ON public.skill_categories USING btree (name);

CREATE INDEX skills_category_id_idx ON public.skills USING btree (category_id);

CREATE UNIQUE INDEX tech_stack_categories_name_key ON public.tech_stack_categories USING btree (name);

CREATE INDEX tech_stacks_category_id_idx ON public.tech_stacks USING btree (category_id);

ALTER TABLE ONLY public.project_images
    ADD CONSTRAINT project_images_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.project_tech_stacks
    ADD CONSTRAINT "project_tech_stacks_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public.projects(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.project_tech_stacks
    ADD CONSTRAINT project_tech_stacks_tech_stack_id_fkey FOREIGN KEY (tech_stack_id) REFERENCES public.tech_stacks(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.project_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.skills
    ADD CONSTRAINT skills_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.skill_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;

ALTER TABLE ONLY public.tech_stacks
    ADD CONSTRAINT tech_stacks_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.tech_stack_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;
