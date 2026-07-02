-- Equipment / price-list items owned by specialist suppliers. Visible only to
-- the owning supplier and to turnkey data center builders.
CREATE TABLE public.dc_equipment_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_id uuid REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  name text NOT NULL,
  category text,
  sku text,
  unit text,
  currency text NOT NULL DEFAULT 'USD',
  list_price numeric NOT NULL DEFAULT 0,
  lead_time_weeks integer,
  source_url text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_equipment_items TO authenticated;
GRANT ALL ON public.dc_equipment_items TO service_role;

ALTER TABLE public.dc_equipment_items ENABLE ROW LEVEL SECURITY;

-- Suppliers manage their own items.
CREATE POLICY "Suppliers manage own equipment" ON public.dc_equipment_items
  FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Turnkey builders may read all supplier equipment (pricing intelligence).
CREATE POLICY "Turnkey builders can view equipment" ON public.dc_equipment_items
  FOR SELECT TO authenticated
  USING (public.is_turnkey_builder(auth.uid()));

CREATE TRIGGER update_dc_equipment_items_updated_at
  BEFORE UPDATE ON public.dc_equipment_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Per-builder discounts a supplier chooses to grant to specific turnkey builders.
CREATE TABLE public.dc_supplier_discounts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  supplier_provider_id uuid REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  turnkey_provider_id uuid NOT NULL REFERENCES public.dc_providers(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  discount_percent numeric NOT NULL DEFAULT 0,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (created_by, turnkey_provider_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_supplier_discounts TO authenticated;
GRANT ALL ON public.dc_supplier_discounts TO service_role;

ALTER TABLE public.dc_supplier_discounts ENABLE ROW LEVEL SECURITY;

-- Suppliers manage the discounts they grant.
CREATE POLICY "Suppliers manage own discounts" ON public.dc_supplier_discounts
  FOR ALL TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Turnkey builders can see discounts granted to a builder profile they own.
CREATE POLICY "Turnkey builders can view discounts granted to them" ON public.dc_supplier_discounts
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.dc_providers p
    WHERE p.id = turnkey_provider_id AND p.created_by = auth.uid()
  ));

CREATE TRIGGER update_dc_supplier_discounts_updated_at
  BEFORE UPDATE ON public.dc_supplier_discounts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();