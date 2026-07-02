-- Add new provider type for shipping/logistics agents
ALTER TYPE public.dc_provider_type ADD VALUE IF NOT EXISTS 'shipping';

-- Equipment datasheets + HS codes
ALTER TABLE public.dc_equipment_items
  ADD COLUMN IF NOT EXISTS datasheet_path text,
  ADD COLUMN IF NOT EXISTS datasheet_name text,
  ADD COLUMN IF NOT EXISTS hs_code text;

-- Datasheets bucket policies (bucket created separately)
CREATE POLICY "Suppliers upload own datasheets"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'datasheets' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Suppliers update own datasheets"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'datasheets' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Suppliers delete own datasheets"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'datasheets' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Owner or turnkey builders read datasheets"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'datasheets'
  AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_turnkey_builder(auth.uid()))
);

-- Shipments posted by turnkey builders and specialist suppliers
CREATE TABLE public.dc_shipments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by uuid NOT NULL REFERENCES auth.users,
  provider_id uuid REFERENCES public.dc_providers(id) ON DELETE SET NULL,
  title text NOT NULL,
  origin text NOT NULL,
  destination text NOT NULL,
  incoterm text NOT NULL DEFAULT 'FOB',
  container_size text NOT NULL DEFAULT '6m',
  design_mode text NOT NULL DEFAULT 'rough',
  pricing_mode text NOT NULL DEFAULT 'bid',
  listed_price numeric,
  currency text NOT NULL DEFAULT 'USD',
  total_weight_kg numeric NOT NULL DEFAULT 0,
  total_volume_m3 numeric NOT NULL DEFAULT 0,
  fill_percent numeric NOT NULL DEFAULT 0,
  cargo jsonb NOT NULL DEFAULT '[]'::jsonb,
  ready_date date,
  notes text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_shipments TO authenticated;
GRANT ALL ON public.dc_shipments TO service_role;
ALTER TABLE public.dc_shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view shipments"
ON public.dc_shipments FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Owners create shipments"
ON public.dc_shipments FOR INSERT TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Owners update shipments"
ON public.dc_shipments FOR UPDATE TO authenticated
USING (auth.uid() = created_by);

CREATE POLICY "Owners delete shipments"
ON public.dc_shipments FOR DELETE TO authenticated
USING (auth.uid() = created_by);

CREATE TRIGGER update_dc_shipments_updated_at
BEFORE UPDATE ON public.dc_shipments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Ownership helper (avoids RLS recursion for bids)
CREATE OR REPLACE FUNCTION public.is_shipment_owner(_shipment_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.dc_shipments s WHERE s.id = _shipment_id AND s.created_by = _user_id);
$$;

-- Bids placed by shipping agents
CREATE TABLE public.dc_shipping_bids (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  shipment_id uuid NOT NULL REFERENCES public.dc_shipments(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users,
  provider_id uuid REFERENCES public.dc_providers(id) ON DELETE SET NULL,
  agent_name text NOT NULL,
  price numeric NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  transit_days integer,
  note text,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.dc_shipping_bids TO authenticated;
GRANT ALL ON public.dc_shipping_bids TO service_role;
ALTER TABLE public.dc_shipping_bids ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Bidder or shipment owner view bids"
ON public.dc_shipping_bids FOR SELECT TO authenticated
USING (auth.uid() = created_by OR public.is_shipment_owner(shipment_id, auth.uid()));

CREATE POLICY "Agents create own bids"
ON public.dc_shipping_bids FOR INSERT TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Bidder or shipment owner update bids"
ON public.dc_shipping_bids FOR UPDATE TO authenticated
USING (auth.uid() = created_by OR public.is_shipment_owner(shipment_id, auth.uid()));

CREATE POLICY "Bidder deletes own bids"
ON public.dc_shipping_bids FOR DELETE TO authenticated
USING (auth.uid() = created_by);

CREATE TRIGGER update_dc_shipping_bids_updated_at
BEFORE UPDATE ON public.dc_shipping_bids
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();