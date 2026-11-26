CREATE TABLE IF NOT EXISTS public.products (
   id      serial         NOT NULL,
   nombre  varchar(255)   NOT NULL,
   precio  numeric(38, 2) NOT NULL,
   stock   int4           NOT NULL,
   CONSTRAINT products_pkey PRIMARY KEY (id),
   CONSTRAINT products_stock_check CHECK ((stock >= 0))
);

CREATE TABLE IF NOT EXISTS public.clientes (
   id              bigserial      NOT NULL,
   nombre          varchar(255)   NOT NULL,
   email           varchar(255)   NOT NULL,
   telefono        varchar(255),
   activo          boolean        NOT NULL DEFAULT true,
   fecha_registro  timestamp      NOT NULL,
   CONSTRAINT clientes_pkey PRIMARY KEY (id),
   CONSTRAINT clientes_email_unique UNIQUE (email)
);