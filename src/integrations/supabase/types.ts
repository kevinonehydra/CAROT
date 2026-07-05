export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audit_team_members: {
        Row: {
          audit_id: string
          created_at: string
          email: string | null
          id: string
          is_lead: boolean | null
          name: string
          role: string
          sort_order: number | null
        }
        Insert: {
          audit_id: string
          created_at?: string
          email?: string | null
          id?: string
          is_lead?: boolean | null
          name: string
          role?: string
          sort_order?: number | null
        }
        Update: {
          audit_id?: string
          created_at?: string
          email?: string | null
          id?: string
          is_lead?: boolean | null
          name?: string
          role?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_team_members_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
        ]
      }
      audits: {
        Row: {
          conclusion: Json | null
          created_at: string
          created_by: string | null
          dc_name: string
          document_control: Json | null
          documents_provided: Json | null
          executive_summary: Json | null
          id: string
          issue_date: string | null
          location: string
          organization_id: string
          prepared_by: string
          project_number: string
          revision: string | null
          sections: Json | null
          status: string
          tier: string | null
          updated_at: string
        }
        Insert: {
          conclusion?: Json | null
          created_at?: string
          created_by?: string | null
          dc_name: string
          document_control?: Json | null
          documents_provided?: Json | null
          executive_summary?: Json | null
          id?: string
          issue_date?: string | null
          location: string
          organization_id: string
          prepared_by: string
          project_number: string
          revision?: string | null
          sections?: Json | null
          status?: string
          tier?: string | null
          updated_at?: string
        }
        Update: {
          conclusion?: Json | null
          created_at?: string
          created_by?: string | null
          dc_name?: string
          document_control?: Json | null
          documents_provided?: Json | null
          executive_summary?: Json | null
          id?: string
          issue_date?: string | null
          location?: string
          organization_id?: string
          prepared_by?: string
          project_number?: string
          revision?: string | null
          sections?: Json | null
          status?: string
          tier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audits_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_sections: {
        Row: {
          created_at: string
          created_by: string
          id: string
          organization_id: string
          subsection_types: string[]
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          organization_id: string
          subsection_types?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          organization_id?: string
          subsection_types?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dc_academy_listings: {
        Row: {
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          created_at: string
          description: string | null
          focus_areas: string[] | null
          id: string
          logo_url: string | null
          org_name: string
          org_type: string
          programs: Json
          region: string | null
          updated_at: string
          user_id: string
          verified: boolean
          website: string | null
        }
        Insert: {
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          focus_areas?: string[] | null
          id?: string
          logo_url?: string | null
          org_name: string
          org_type: string
          programs?: Json
          region?: string | null
          updated_at?: string
          user_id: string
          verified?: boolean
          website?: string | null
        }
        Update: {
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          focus_areas?: string[] | null
          id?: string
          logo_url?: string | null
          org_name?: string
          org_type?: string
          programs?: Json
          region?: string | null
          updated_at?: string
          user_id?: string
          verified?: boolean
          website?: string | null
        }
        Relationships: []
      }
      dc_alert_log: {
        Row: {
          created_at: string
          id: string
          signal_key: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          signal_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          signal_key?: string
          user_id?: string
        }
        Relationships: []
      }
      dc_alert_preferences: {
        Row: {
          created_at: string
          id: string
          muted_categories: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          muted_categories?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          muted_categories?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dc_equipment_items: {
        Row: {
          category: string | null
          created_at: string
          created_by: string
          currency: string
          datasheet_name: string | null
          datasheet_path: string | null
          description: string | null
          hs_code: string | null
          id: string
          lead_time_weeks: number | null
          list_price: number
          name: string
          provider_id: string | null
          sku: string | null
          source_url: string | null
          unit: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by: string
          currency?: string
          datasheet_name?: string | null
          datasheet_path?: string | null
          description?: string | null
          hs_code?: string | null
          id?: string
          lead_time_weeks?: number | null
          list_price?: number
          name: string
          provider_id?: string | null
          sku?: string | null
          source_url?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          datasheet_name?: string | null
          datasheet_path?: string | null
          description?: string | null
          hs_code?: string | null
          id?: string
          lead_time_weeks?: number | null
          list_price?: number
          name?: string
          provider_id?: string | null
          sku?: string | null
          source_url?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_equipment_items_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_equipment_items_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_expansion_specs: {
        Row: {
          budget_usd: number | null
          contact_email: string | null
          contact_phone: string | null
          continent: string | null
          country: string | null
          created_at: string
          created_by: string
          description: string | null
          document_name: string | null
          document_path: string | null
          id: string
          is_full_mep: boolean
          operator_company: string
          scope_items: string[]
          timeline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          budget_usd?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          document_name?: string | null
          document_path?: string | null
          id?: string
          is_full_mep?: boolean
          operator_company: string
          scope_items?: string[]
          timeline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          budget_usd?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          document_name?: string | null
          document_path?: string | null
          id?: string
          is_full_mep?: boolean
          operator_company?: string
          scope_items?: string[]
          timeline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dc_learning_progress: {
        Row: {
          completed_steps: number[]
          created_at: string
          id: string
          pathway_id: string
          status: string
          target_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_steps?: number[]
          created_at?: string
          id?: string
          pathway_id: string
          status?: string
          target_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_steps?: number[]
          created_at?: string
          id?: string
          pathway_id?: string
          status?: string
          target_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dc_notifications: {
        Row: {
          created_at: string
          id: string
          link: string | null
          message: string | null
          read: boolean
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read?: boolean
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read?: boolean
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dc_opportunities: {
        Row: {
          capacity_band: string | null
          contact_email: string | null
          continent: string | null
          country: string | null
          created_at: string
          created_by: string
          description: string | null
          disciplines: string[]
          id: string
          opportunity_type: string
          request_type: string
          standards: string[]
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          capacity_band?: string | null
          contact_email?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          disciplines?: string[]
          id?: string
          opportunity_type?: string
          request_type?: string
          standards?: string[]
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity_band?: string | null
          contact_email?: string | null
          continent?: string | null
          country?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          disciplines?: string[]
          id?: string
          opportunity_type?: string
          request_type?: string
          standards?: string[]
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      dc_opportunity_recipients: {
        Row: {
          created_at: string
          id: string
          opportunity_id: string
          provider_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          opportunity_id: string
          provider_id: string
        }
        Update: {
          created_at?: string
          id?: string
          opportunity_id?: string
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_opportunity_recipients_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "dc_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_opportunity_recipients_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_opportunity_recipients_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_opportunity_responses: {
        Row: {
          availability: string | null
          capability_statement: string
          created_at: string
          created_by: string
          id: string
          opportunity_id: string
          provider_id: string | null
          references_text: string | null
          region_served: string | null
          requested_meeting: boolean
          updated_at: string
        }
        Insert: {
          availability?: string | null
          capability_statement: string
          created_at?: string
          created_by: string
          id?: string
          opportunity_id: string
          provider_id?: string | null
          references_text?: string | null
          region_served?: string | null
          requested_meeting?: boolean
          updated_at?: string
        }
        Update: {
          availability?: string | null
          capability_statement?: string
          created_at?: string
          created_by?: string
          id?: string
          opportunity_id?: string
          provider_id?: string | null
          references_text?: string | null
          region_served?: string | null
          requested_meeting?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_opportunity_responses_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "dc_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_opportunity_responses_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_opportunity_responses_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_planner_leads: {
        Row: {
          build_type: string | null
          continent: string | null
          cooling_type: string | null
          country: string | null
          created_at: string
          est_capex_max: number | null
          est_capex_min: number | null
          id: string
          kw_per_rack: number | null
          missing_items: string[]
          notes: string | null
          project_name: string | null
          rack_count: number | null
          readiness_score: number | null
          total_it_load_kw: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          build_type?: string | null
          continent?: string | null
          cooling_type?: string | null
          country?: string | null
          created_at?: string
          est_capex_max?: number | null
          est_capex_min?: number | null
          id?: string
          kw_per_rack?: number | null
          missing_items?: string[]
          notes?: string | null
          project_name?: string | null
          rack_count?: number | null
          readiness_score?: number | null
          total_it_load_kw?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          build_type?: string | null
          continent?: string | null
          cooling_type?: string | null
          country?: string | null
          created_at?: string
          est_capex_max?: number | null
          est_capex_min?: number | null
          id?: string
          kw_per_rack?: number | null
          missing_items?: string[]
          notes?: string | null
          project_name?: string | null
          rack_count?: number | null
          readiness_score?: number | null
          total_it_load_kw?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dc_provider_reviews: {
        Row: {
          comment: string | null
          communication_rating: number | null
          created_at: string
          evidence_link: string | null
          id: string
          opportunity_id: string | null
          provider_id: string
          quality_rating: number | null
          rating: number
          reviewer_id: string
          reviewer_name: string | null
          timeliness_rating: number | null
          title: string | null
          updated_at: string
        }
        Insert: {
          comment?: string | null
          communication_rating?: number | null
          created_at?: string
          evidence_link?: string | null
          id?: string
          opportunity_id?: string | null
          provider_id: string
          quality_rating?: number | null
          rating: number
          reviewer_id: string
          reviewer_name?: string | null
          timeliness_rating?: number | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          comment?: string | null
          communication_rating?: number | null
          created_at?: string
          evidence_link?: string | null
          id?: string
          opportunity_id?: string | null
          provider_id?: string
          quality_rating?: number | null
          rating?: number
          reviewer_id?: string
          reviewer_name?: string | null
          timeliness_rating?: number | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_provider_reviews_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "dc_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_provider_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_provider_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_providers: {
        Row: {
          address: string | null
          availability: string | null
          avg_rating: number
          capabilities: string[]
          capability_tags: string[]
          capacity_bands: string[]
          company_name: string
          company_size: string | null
          contact_person: string | null
          continent: string
          contracted_by: string[]
          contracted_project_count: number
          country: string | null
          created_at: string
          created_by: string | null
          dc_experience: string[]
          delivery_modes: string[]
          description: string | null
          email: string | null
          established_year: number | null
          evidence_library_links: Json
          evidence_links: string[]
          evidence_types: string[]
          freight_types: string[]
          id: string
          is_leader: boolean
          logo_url: string | null
          maturity_level: string | null
          operational_capacity_mw: number
          ownership_attributes: string[]
          ownership_type: string | null
          phone: string | null
          planned_capacity_mw: number
          project_count: number
          provider_type: Database["public"]["Enums"]["dc_provider_type"]
          reach: string | null
          regions_served: string[]
          review_count: number
          score: number
          sectors_served: string[]
          specialist_category: string | null
          standards_familiarity: string[]
          tier_designers: Json
          total_project_value: number
          turnkey_build_count: number
          turnkey_evidence: string[]
          turnkey_qualifications: string[]
          turnkey_qualified: boolean
          turnkey_reference_contacts: Json
          turnkey_references: string | null
          updated_at: string
          verification_badges: string[]
          verified: boolean
          website: string | null
          years_experience: number
        }
        Insert: {
          address?: string | null
          availability?: string | null
          avg_rating?: number
          capabilities?: string[]
          capability_tags?: string[]
          capacity_bands?: string[]
          company_name: string
          company_size?: string | null
          contact_person?: string | null
          continent: string
          contracted_by?: string[]
          contracted_project_count?: number
          country?: string | null
          created_at?: string
          created_by?: string | null
          dc_experience?: string[]
          delivery_modes?: string[]
          description?: string | null
          email?: string | null
          established_year?: number | null
          evidence_library_links?: Json
          evidence_links?: string[]
          evidence_types?: string[]
          freight_types?: string[]
          id?: string
          is_leader?: boolean
          logo_url?: string | null
          maturity_level?: string | null
          operational_capacity_mw?: number
          ownership_attributes?: string[]
          ownership_type?: string | null
          phone?: string | null
          planned_capacity_mw?: number
          project_count?: number
          provider_type: Database["public"]["Enums"]["dc_provider_type"]
          reach?: string | null
          regions_served?: string[]
          review_count?: number
          score?: number
          sectors_served?: string[]
          specialist_category?: string | null
          standards_familiarity?: string[]
          tier_designers?: Json
          total_project_value?: number
          turnkey_build_count?: number
          turnkey_evidence?: string[]
          turnkey_qualifications?: string[]
          turnkey_qualified?: boolean
          turnkey_reference_contacts?: Json
          turnkey_references?: string | null
          updated_at?: string
          verification_badges?: string[]
          verified?: boolean
          website?: string | null
          years_experience?: number
        }
        Update: {
          address?: string | null
          availability?: string | null
          avg_rating?: number
          capabilities?: string[]
          capability_tags?: string[]
          capacity_bands?: string[]
          company_name?: string
          company_size?: string | null
          contact_person?: string | null
          continent?: string
          contracted_by?: string[]
          contracted_project_count?: number
          country?: string | null
          created_at?: string
          created_by?: string | null
          dc_experience?: string[]
          delivery_modes?: string[]
          description?: string | null
          email?: string | null
          established_year?: number | null
          evidence_library_links?: Json
          evidence_links?: string[]
          evidence_types?: string[]
          freight_types?: string[]
          id?: string
          is_leader?: boolean
          logo_url?: string | null
          maturity_level?: string | null
          operational_capacity_mw?: number
          ownership_attributes?: string[]
          ownership_type?: string | null
          phone?: string | null
          planned_capacity_mw?: number
          project_count?: number
          provider_type?: Database["public"]["Enums"]["dc_provider_type"]
          reach?: string | null
          regions_served?: string[]
          review_count?: number
          score?: number
          sectors_served?: string[]
          specialist_category?: string | null
          standards_familiarity?: string[]
          tier_designers?: Json
          total_project_value?: number
          turnkey_build_count?: number
          turnkey_evidence?: string[]
          turnkey_qualifications?: string[]
          turnkey_qualified?: boolean
          turnkey_reference_contacts?: Json
          turnkey_references?: string | null
          updated_at?: string
          verification_badges?: string[]
          verified?: boolean
          website?: string | null
          years_experience?: number
        }
        Relationships: []
      }
      dc_shipments: {
        Row: {
          cargo: Json
          container_size: string
          created_at: string
          created_by: string
          currency: string
          design_mode: string
          destination: string
          fill_percent: number
          id: string
          incoterm: string
          listed_price: number | null
          notes: string | null
          origin: string
          pricing_mode: string
          provider_id: string | null
          ready_date: string | null
          status: string
          title: string
          total_volume_m3: number
          total_weight_kg: number
          updated_at: string
        }
        Insert: {
          cargo?: Json
          container_size?: string
          created_at?: string
          created_by: string
          currency?: string
          design_mode?: string
          destination: string
          fill_percent?: number
          id?: string
          incoterm?: string
          listed_price?: number | null
          notes?: string | null
          origin: string
          pricing_mode?: string
          provider_id?: string | null
          ready_date?: string | null
          status?: string
          title: string
          total_volume_m3?: number
          total_weight_kg?: number
          updated_at?: string
        }
        Update: {
          cargo?: Json
          container_size?: string
          created_at?: string
          created_by?: string
          currency?: string
          design_mode?: string
          destination?: string
          fill_percent?: number
          id?: string
          incoterm?: string
          listed_price?: number | null
          notes?: string | null
          origin?: string
          pricing_mode?: string
          provider_id?: string | null
          ready_date?: string | null
          status?: string
          title?: string
          total_volume_m3?: number
          total_weight_kg?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_shipments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_shipments_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_shipping_bids: {
        Row: {
          agent_name: string
          created_at: string
          created_by: string
          currency: string
          id: string
          note: string | null
          price: number
          provider_id: string | null
          shipment_id: string
          status: string
          transit_days: number | null
          updated_at: string
        }
        Insert: {
          agent_name: string
          created_at?: string
          created_by: string
          currency?: string
          id?: string
          note?: string | null
          price: number
          provider_id?: string | null
          shipment_id: string
          status?: string
          transit_days?: number | null
          updated_at?: string
        }
        Update: {
          agent_name?: string
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          note?: string | null
          price?: number
          provider_id?: string | null
          shipment_id?: string
          status?: string
          transit_days?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_shipping_bids_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_shipping_bids_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_shipping_bids_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "dc_shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_supplier_discounts: {
        Row: {
          created_at: string
          created_by: string
          discount_percent: number
          id: string
          note: string | null
          supplier_provider_id: string | null
          turnkey_provider_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          discount_percent?: number
          id?: string
          note?: string | null
          supplier_provider_id?: string | null
          turnkey_provider_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          discount_percent?: number
          id?: string
          note?: string | null
          supplier_provider_id?: string | null
          turnkey_provider_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_supplier_discounts_supplier_provider_id_fkey"
            columns: ["supplier_provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_supplier_discounts_supplier_provider_id_fkey"
            columns: ["supplier_provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_supplier_discounts_turnkey_provider_id_fkey"
            columns: ["turnkey_provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_supplier_discounts_turnkey_provider_id_fkey"
            columns: ["turnkey_provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      dc_talent: {
        Row: {
          availability: string | null
          certifications: string[]
          competence_level: string | null
          contact_email: string | null
          contact_phone: string | null
          continent: string
          country: string | null
          created_at: string
          dc_experience: string[]
          dc_experience_text: string | null
          discipline: string | null
          experience_level: string | null
          full_name: string
          hourly_rate_usd: number | null
          id: string
          non_dc_experience_text: string | null
          non_dc_sectors: string[]
          references_text: string | null
          remote_advisory: boolean
          role: string
          score: number
          skills: string[]
          standards: string[]
          summary: string | null
          updated_at: string
          user_id: string
          verified: boolean
          willing_to_relocate: boolean
          years_experience: number | null
        }
        Insert: {
          availability?: string | null
          certifications?: string[]
          competence_level?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          continent: string
          country?: string | null
          created_at?: string
          dc_experience?: string[]
          dc_experience_text?: string | null
          discipline?: string | null
          experience_level?: string | null
          full_name: string
          hourly_rate_usd?: number | null
          id?: string
          non_dc_experience_text?: string | null
          non_dc_sectors?: string[]
          references_text?: string | null
          remote_advisory?: boolean
          role: string
          score?: number
          skills?: string[]
          standards?: string[]
          summary?: string | null
          updated_at?: string
          user_id: string
          verified?: boolean
          willing_to_relocate?: boolean
          years_experience?: number | null
        }
        Update: {
          availability?: string | null
          certifications?: string[]
          competence_level?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          continent?: string
          country?: string | null
          created_at?: string
          dc_experience?: string[]
          dc_experience_text?: string | null
          discipline?: string | null
          experience_level?: string | null
          full_name?: string
          hourly_rate_usd?: number | null
          id?: string
          non_dc_experience_text?: string | null
          non_dc_sectors?: string[]
          references_text?: string | null
          remote_advisory?: boolean
          role?: string
          score?: number
          skills?: string[]
          standards?: string[]
          summary?: string | null
          updated_at?: string
          user_id?: string
          verified?: boolean
          willing_to_relocate?: boolean
          years_experience?: number | null
        }
        Relationships: []
      }
      dc_verification_requests: {
        Row: {
          badge: string
          created_at: string
          created_by: string
          evidence_note: string | null
          evidence_url: string | null
          id: string
          provider_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          badge: string
          created_at?: string
          created_by: string
          evidence_note?: string | null
          evidence_url?: string | null
          id?: string
          provider_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          badge?: string
          created_at?: string
          created_by?: string
          evidence_note?: string | null
          evidence_url?: string | null
          id?: string
          provider_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dc_verification_requests_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dc_verification_requests_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "dc_providers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      evidence_files: {
        Row: {
          audit_id: string
          caption: string | null
          created_at: string
          file_name: string
          file_size_bytes: number | null
          file_type: string
          id: string
          section_id: string | null
          storage_path: string
          uploaded_by: string | null
        }
        Insert: {
          audit_id: string
          caption?: string | null
          created_at?: string
          file_name: string
          file_size_bytes?: number | null
          file_type: string
          id?: string
          section_id?: string | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          audit_id?: string
          caption?: string | null
          created_at?: string
          file_name?: string
          file_size_bytes?: number | null
          file_type?: string
          id?: string
          section_id?: string | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_files_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          organization_id: string
          role: Database["public"]["Enums"]["app_role"]
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          organization_id: string
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          logo_url: string | null
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          organization_id: string | null
          subscription_active: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          organization_id?: string | null
          subscription_active?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          organization_id?: string | null
          subscription_active?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      dc_academy_listings_public: {
        Row: {
          country: string | null
          created_at: string | null
          description: string | null
          focus_areas: string[] | null
          id: string | null
          logo_url: string | null
          org_name: string | null
          org_type: string | null
          programs: Json | null
          region: string | null
          updated_at: string | null
          user_id: string | null
          verified: boolean | null
          website: string | null
        }
        Insert: {
          country?: string | null
          created_at?: string | null
          description?: string | null
          focus_areas?: string[] | null
          id?: string | null
          logo_url?: string | null
          org_name?: string | null
          org_type?: string | null
          programs?: Json | null
          region?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string | null
          description?: string | null
          focus_areas?: string[] | null
          id?: string | null
          logo_url?: string | null
          org_name?: string | null
          org_type?: string | null
          programs?: Json | null
          region?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Relationships: []
      }
      dc_providers_public: {
        Row: {
          availability: string | null
          avg_rating: number | null
          capabilities: string[] | null
          capability_tags: string[] | null
          capacity_bands: string[] | null
          company_name: string | null
          company_size: string | null
          contact_person: string | null
          continent: string | null
          contracted_by: string[] | null
          contracted_project_count: number | null
          country: string | null
          created_at: string | null
          created_by: string | null
          dc_experience: string[] | null
          delivery_modes: string[] | null
          description: string | null
          established_year: number | null
          evidence_library_links: Json | null
          evidence_links: string[] | null
          evidence_types: string[] | null
          freight_types: string[] | null
          id: string | null
          is_leader: boolean | null
          logo_url: string | null
          maturity_level: string | null
          operational_capacity_mw: number | null
          ownership_attributes: string[] | null
          ownership_type: string | null
          planned_capacity_mw: number | null
          project_count: number | null
          provider_type: Database["public"]["Enums"]["dc_provider_type"] | null
          reach: string | null
          regions_served: string[] | null
          review_count: number | null
          score: number | null
          sectors_served: string[] | null
          specialist_category: string | null
          standards_familiarity: string[] | null
          tier_designers: Json | null
          total_project_value: number | null
          turnkey_build_count: number | null
          turnkey_evidence: string[] | null
          turnkey_qualifications: string[] | null
          turnkey_qualified: boolean | null
          turnkey_reference_contacts: Json | null
          turnkey_references: string | null
          updated_at: string | null
          verification_badges: string[] | null
          verified: boolean | null
          website: string | null
          years_experience: number | null
        }
        Insert: {
          availability?: string | null
          avg_rating?: number | null
          capabilities?: string[] | null
          capability_tags?: string[] | null
          capacity_bands?: string[] | null
          company_name?: string | null
          company_size?: string | null
          contact_person?: string | null
          continent?: string | null
          contracted_by?: string[] | null
          contracted_project_count?: number | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          dc_experience?: string[] | null
          delivery_modes?: string[] | null
          description?: string | null
          established_year?: number | null
          evidence_library_links?: Json | null
          evidence_links?: string[] | null
          evidence_types?: string[] | null
          freight_types?: string[] | null
          id?: string | null
          is_leader?: boolean | null
          logo_url?: string | null
          maturity_level?: string | null
          operational_capacity_mw?: number | null
          ownership_attributes?: string[] | null
          ownership_type?: string | null
          planned_capacity_mw?: number | null
          project_count?: number | null
          provider_type?: Database["public"]["Enums"]["dc_provider_type"] | null
          reach?: string | null
          regions_served?: string[] | null
          review_count?: number | null
          score?: number | null
          sectors_served?: string[] | null
          specialist_category?: string | null
          standards_familiarity?: string[] | null
          tier_designers?: Json | null
          total_project_value?: number | null
          turnkey_build_count?: number | null
          turnkey_evidence?: string[] | null
          turnkey_qualifications?: string[] | null
          turnkey_qualified?: boolean | null
          turnkey_reference_contacts?: Json | null
          turnkey_references?: string | null
          updated_at?: string | null
          verification_badges?: string[] | null
          verified?: boolean | null
          website?: string | null
          years_experience?: number | null
        }
        Update: {
          availability?: string | null
          avg_rating?: number | null
          capabilities?: string[] | null
          capability_tags?: string[] | null
          capacity_bands?: string[] | null
          company_name?: string | null
          company_size?: string | null
          contact_person?: string | null
          continent?: string | null
          contracted_by?: string[] | null
          contracted_project_count?: number | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          dc_experience?: string[] | null
          delivery_modes?: string[] | null
          description?: string | null
          established_year?: number | null
          evidence_library_links?: Json | null
          evidence_links?: string[] | null
          evidence_types?: string[] | null
          freight_types?: string[] | null
          id?: string | null
          is_leader?: boolean | null
          logo_url?: string | null
          maturity_level?: string | null
          operational_capacity_mw?: number | null
          ownership_attributes?: string[] | null
          ownership_type?: string | null
          planned_capacity_mw?: number | null
          project_count?: number | null
          provider_type?: Database["public"]["Enums"]["dc_provider_type"] | null
          reach?: string | null
          regions_served?: string[] | null
          review_count?: number | null
          score?: number | null
          sectors_served?: string[] | null
          specialist_category?: string | null
          standards_familiarity?: string[] | null
          tier_designers?: Json | null
          total_project_value?: number | null
          turnkey_build_count?: number | null
          turnkey_evidence?: string[] | null
          turnkey_qualifications?: string[] | null
          turnkey_qualified?: boolean | null
          turnkey_reference_contacts?: Json | null
          turnkey_references?: string | null
          updated_at?: string | null
          verification_badges?: string[] | null
          verified?: boolean | null
          website?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      can_assign_profile_org: {
        Args: { _new_org: string; _user_id: string }
        Returns: boolean
      }
      can_view_expansion_spec: {
        Args: { _spec_id: string; _user_id: string }
        Returns: boolean
      }
      can_view_opportunity: {
        Args: { _opp_id: string; _user_id: string }
        Returns: boolean
      }
      create_notification: {
        Args: {
          _link?: string
          _message?: string
          _title: string
          _type: string
          _user_id: string
        }
        Returns: string
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_academy_contacts: {
        Args: never
        Returns: {
          contact_email: string
          contact_phone: string
          id: string
        }[]
      }
      get_expansion_spec_contacts: {
        Args: never
        Returns: {
          budget_usd: number
          contact_email: string
          contact_phone: string
          id: string
        }[]
      }
      get_provider_contacts: {
        Args: never
        Returns: {
          address: string
          email: string
          id: string
          phone: string
        }[]
      }
      get_talent_directory: {
        Args: never
        Returns: {
          full_name: string
          id: string
          years_experience: number
        }[]
      }
      get_user_org_id: { Args: { _user_id: string }; Returns: string }
      has_active_subscription: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_shipment_owner: {
        Args: { _shipment_id: string; _user_id: string }
        Returns: boolean
      }
      is_turnkey_builder: { Args: { _user_id: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "member" | "viewer"
      dc_provider_type: "turnkey" | "specialist" | "operator" | "shipping"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member", "viewer"],
      dc_provider_type: ["turnkey", "specialist", "operator", "shipping"],
    },
  },
} as const
