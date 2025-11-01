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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_settings: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: Json | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value?: Json | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          user_email: string | null
          wheel_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          wheel_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          user_email?: string | null
          wheel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_wheel_id_fkey"
            columns: ["wheel_id"]
            isOneToOne: false
            referencedRelation: "wheels"
            referencedColumns: ["id"]
          },
        ]
      }
      checkout_sessions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          paypal_order_id: string | null
          plan_id: string
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          paypal_order_id?: string | null
          plan_id: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          paypal_order_id?: string | null
          plan_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkout_sessions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_used: boolean | null
          reward_description: string | null
          reward_title: string
          spin_id: string | null
          used_at: string | null
          wheel_id: string
        }
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_used?: boolean | null
          reward_description?: string | null
          reward_title: string
          spin_id?: string | null
          used_at?: string | null
          wheel_id: string
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          is_used?: boolean | null
          reward_description?: string | null
          reward_title?: string
          spin_id?: string | null
          used_at?: string | null
          wheel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_spin_id_fkey"
            columns: ["spin_id"]
            isOneToOne: false
            referencedRelation: "spins"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupons_wheel_id_fkey"
            columns: ["wheel_id"]
            isOneToOne: false
            referencedRelation: "wheels"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string | null
          phone: string | null
          user_agent: string | null
          user_ip_address: unknown | null
          wheel_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          user_agent?: string | null
          user_ip_address?: unknown | null
          wheel_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          user_agent?: string | null
          user_ip_address?: unknown | null
          wheel_id?: string
        }
        Relationships: []
      }
      onboarding_responses: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          step1_goal: string | null
          step2_source: string | null
          step3_youtube_tutorial: string | null
          step4_app_knowledge: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          step1_goal?: string | null
          step2_source?: string | null
          step3_youtube_tutorial?: string | null
          step4_app_knowledge?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          step1_goal?: string | null
          step2_source?: string | null
          step3_youtube_tutorial?: string | null
          step4_app_knowledge?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          order_id: string
          product_description: string | null
          product_name: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          order_id: string
          product_description?: string | null
          product_name: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          order_id?: string
          product_description?: string | null
          product_name?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_order_items_order_id"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json | null
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          notes: string | null
          order_number: string
          payment_method: string | null
          payment_status: string
          shipping_address: Json | null
          status: string
          total_amount: number
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_address?: Json | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          notes?: string | null
          order_number: string
          payment_method?: string | null
          payment_status?: string
          shipping_address?: Json | null
          status?: string
          total_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_address?: Json | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          notes?: string | null
          order_number?: string
          payment_method?: string | null
          payment_status?: string
          shipping_address?: Json | null
          status?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      password_reset_requests: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      password_reset_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          token: string
          used_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          token: string
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          created_at: string
          id: string
          paypal_client_id: string | null
          paypal_client_secret: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          paypal_client_id?: string | null
          paypal_client_secret?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          paypal_client_id?: string | null
          paypal_client_secret?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          images: Json | null
          is_active: boolean | null
          metadata: Json | null
          name: string
          price: number
          sku: string | null
          stock_quantity: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          metadata?: Json | null
          name: string
          price?: number
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          metadata?: Json | null
          name?: string
          price?: number
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          booking_url: string | null
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_name: string | null
          business_phone: string | null
          created_at: string
          currency_preference: string | null
          display_name: string | null
          google_review_url: string | null
          id: string
          is_admin: boolean | null
          location: string | null
          logo_url: string | null
          subscription_status: string | null
          trial_expiry: string | null
          updated_at: string
          user_id: string
          username: string | null
          website_url: string | null
        }
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          booking_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          currency_preference?: string | null
          display_name?: string | null
          google_review_url?: string | null
          id?: string
          is_admin?: boolean | null
          location?: string | null
          logo_url?: string | null
          subscription_status?: string | null
          trial_expiry?: string | null
          updated_at?: string
          user_id: string
          username?: string | null
          website_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          booking_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          currency_preference?: string | null
          display_name?: string | null
          google_review_url?: string | null
          id?: string
          is_admin?: boolean | null
          location?: string | null
          logo_url?: string | null
          subscription_status?: string | null
          trial_expiry?: string | null
          updated_at?: string
          user_id?: string
          username?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          banner_url: string | null
          business_address: string | null
          business_description: string | null
          business_email: string | null
          business_name: string | null
          business_phone: string | null
          created_at: string
          display_name: string | null
          google_review_url: string | null
          id: string
          is_public: boolean
          logo_url: string | null
          updated_at: string
          user_id: string
          username: string | null
          website_url: string | null
        }
        Insert: {
          banner_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          display_name?: string | null
          google_review_url?: string | null
          id?: string
          is_public?: boolean
          logo_url?: string | null
          updated_at?: string
          user_id: string
          username?: string | null
          website_url?: string | null
        }
        Update: {
          banner_url?: string | null
          business_address?: string | null
          business_description?: string | null
          business_email?: string | null
          business_name?: string | null
          business_phone?: string | null
          created_at?: string
          display_name?: string | null
          google_review_url?: string | null
          id?: string
          is_public?: boolean
          logo_url?: string | null
          updated_at?: string
          user_id?: string
          username?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      rewards: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          probability: number
          title: string
          type: string
          updated_at: string
          value: string | null
          wheel_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          probability?: number
          title: string
          type?: string
          updated_at?: string
          value?: string | null
          wheel_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          probability?: number
          title?: string
          type?: string
          updated_at?: string
          value?: string | null
          wheel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_wheel_id_fkey"
            columns: ["wheel_id"]
            isOneToOne: false
            referencedRelation: "wheels"
            referencedColumns: ["id"]
          },
        ]
      }
      spins: {
        Row: {
          coupon_code: string | null
          created_at: string
          id: string
          is_redeemed: boolean | null
          redeemed_at: string | null
          result_type: string | null
          reward_id: string | null
          user_agent: string | null
          user_email: string | null
          user_ip_address: unknown | null
          user_name: string | null
          user_phone: string | null
          wheel_id: string
        }
        Insert: {
          coupon_code?: string | null
          created_at?: string
          id?: string
          is_redeemed?: boolean | null
          redeemed_at?: string | null
          result_type?: string | null
          reward_id?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_ip_address?: unknown | null
          user_name?: string | null
          user_phone?: string | null
          wheel_id: string
        }
        Update: {
          coupon_code?: string | null
          created_at?: string
          id?: string
          is_redeemed?: boolean | null
          redeemed_at?: string | null
          result_type?: string | null
          reward_id?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_ip_address?: unknown | null
          user_name?: string | null
          user_phone?: string | null
          wheel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spins_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spins_wheel_id_fkey"
            columns: ["wheel_id"]
            isOneToOne: false
            referencedRelation: "wheels"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          active: boolean | null
          analytics_enabled: boolean | null
          created_at: string
          custom_branding: boolean | null
          description: string | null
          features: Json | null
          id: string
          max_rewards_per_wheel: number | null
          max_spins_per_month: number | null
          max_wheels: number | null
          membership_duration_days: number | null
          name: string
          price_monthly: number
          price_yearly: number | null
          priority_support: boolean | null
          team_members_allowed: number | null
          updated_at: string
        }
        Insert: {
          active?: boolean | null
          analytics_enabled?: boolean | null
          created_at?: string
          custom_branding?: boolean | null
          description?: string | null
          features?: Json | null
          id?: string
          max_rewards_per_wheel?: number | null
          max_spins_per_month?: number | null
          max_wheels?: number | null
          membership_duration_days?: number | null
          name: string
          price_monthly: number
          price_yearly?: number | null
          priority_support?: boolean | null
          team_members_allowed?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean | null
          analytics_enabled?: boolean | null
          created_at?: string
          custom_branding?: boolean | null
          description?: string | null
          features?: Json | null
          id?: string
          max_rewards_per_wheel?: number | null
          max_spins_per_month?: number | null
          max_wheels?: number | null
          membership_duration_days?: number | null
          name?: string
          price_monthly?: number
          price_yearly?: number | null
          priority_support?: boolean | null
          team_members_allowed?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          payment_id: string | null
          payment_method: string | null
          plan_id: string
          status: string
          trial_end: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          payment_id?: string | null
          payment_method?: string | null
          plan_id: string
          status?: string
          trial_end?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          payment_id?: string | null
          payment_method?: string | null
          plan_id?: string
          status?: string
          trial_end?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          id: string
          invited_at: string | null
          invited_by: string | null
          joined_at: string | null
          role: string
          team_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          joined_at?: string | null
          role?: string
          team_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          joined_at?: string | null
          role?: string
          team_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          subscription_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      translations: {
        Row: {
          created_at: string
          id: string
          key: string
          language_code: string
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          language_code: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          language_code?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_languages: {
        Row: {
          created_at: string
          id: string
          language_code: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          language_code?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          language_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_payment_settings: {
        Row: {
          client_id: string | null
          client_secret: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          provider: string
          updated_at: string | null
          user_id: string | null
          webhook_secret: string | null
        }
        Insert: {
          client_id?: string | null
          client_secret?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          provider: string
          updated_at?: string | null
          user_id?: string | null
          webhook_secret?: string | null
        }
        Update: {
          client_id?: string | null
          client_secret?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          provider?: string
          updated_at?: string | null
          user_id?: string | null
          webhook_secret?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_spins: {
        Row: {
          created_at: string
          id: string
          ip_address: unknown
          spin_count: number
          spin_date: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address: unknown
          spin_count?: number
          spin_date?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: unknown
          spin_count?: number
          spin_date?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_spins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_statistics: {
        Row: {
          created_at: string
          id: string
          total_coupons_issued: number | null
          total_emails_collected: number | null
          total_review_clicks: number | null
          total_spins: number | null
          total_wheels_created: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          total_coupons_issued?: number | null
          total_emails_collected?: number | null
          total_review_clicks?: number | null
          total_spins?: number | null
          total_wheels_created?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          total_coupons_issued?: number | null
          total_emails_collected?: number | null
          total_review_clicks?: number | null
          total_spins?: number | null
          total_wheels_created?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vouchers: {
        Row: {
          claimed_at: string | null
          code: string
          created_at: string
          email: string | null
          expires_at: string | null
          id: string
          is_claimed: boolean | null
          qr_code_url: string | null
          reward_description: string | null
          reward_title: string
          scan_count: number | null
          scan_limit: number | null
          updated_at: string
          user_id: string | null
          wheel_id: string | null
        }
        Insert: {
          claimed_at?: string | null
          code: string
          created_at?: string
          email?: string | null
          expires_at?: string | null
          id?: string
          is_claimed?: boolean | null
          qr_code_url?: string | null
          reward_description?: string | null
          reward_title: string
          scan_count?: number | null
          scan_limit?: number | null
          updated_at?: string
          user_id?: string | null
          wheel_id?: string | null
        }
        Update: {
          claimed_at?: string | null
          code?: string
          created_at?: string
          email?: string | null
          expires_at?: string | null
          id?: string
          is_claimed?: boolean | null
          qr_code_url?: string | null
          reward_description?: string | null
          reward_title?: string
          scan_count?: number | null
          scan_limit?: number | null
          updated_at?: string
          user_id?: string | null
          wheel_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vouchers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "vouchers_wheel_id_fkey"
            columns: ["wheel_id"]
            isOneToOne: false
            referencedRelation: "wheels"
            referencedColumns: ["id"]
          },
        ]
      }
      wheels: {
        Row: {
          background_color: string | null
          created_at: string
          description: string | null
          facebook_page_url: string | null
          google_review_url: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          require_email: boolean | null
          require_phone: boolean | null
          slug: string
          spin_limit_per_user: number | null
          team_id: string | null
          text_color: string | null
          thank_you_message: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          background_color?: string | null
          created_at?: string
          description?: string | null
          facebook_page_url?: string | null
          google_review_url?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          require_email?: boolean | null
          require_phone?: boolean | null
          slug: string
          spin_limit_per_user?: number | null
          team_id?: string | null
          text_color?: string | null
          thank_you_message?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          background_color?: string | null
          created_at?: string
          description?: string | null
          facebook_page_url?: string | null
          google_review_url?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          require_email?: boolean | null
          require_phone?: boolean | null
          slug?: string
          spin_limit_per_user?: number | null
          team_id?: string | null
          text_color?: string | null
          thank_you_message?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wheels_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_coupon_by_code: {
        Args: { p_code: string }
        Returns: {
          code: string
          created_at: string
          expires_at: string | null
          id: string
          is_used: boolean | null
          reward_description: string | null
          reward_title: string
          spin_id: string | null
          used_at: string | null
          wheel_id: string
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_team_admin_or_owner: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_team_owner: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "business_owner" | "staff" | "user"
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
      app_role: ["admin", "business_owner", "staff", "user"],
    },
  },
} as const
