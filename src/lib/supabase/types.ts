export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          order_index: number
          created_at: string
        }
        Insert: {
          name: string
          slug: string
          order_index?: number
        }
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
        Relationships: []
      }
      courses: {
        Row: {
          id: string
          category_id: string | null
          title: string
          slug: string
          tagline: string | null
          description: string | null
          thumbnail_url: string | null
          duration_minutes: number
          status: 'draft' | 'published' | 'coming_soon'
          order_index: number
          format: string | null
          start_date: string | null
          max_students: number | null
          features: Json | null
          price_cents: number | null
          stripe_product_id: string | null
          stripe_price_id: string | null
          upsell_1to1: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          title: string
          slug: string
          tagline?: string | null
          description?: string | null
          thumbnail_url?: string | null
          duration_minutes?: number
          status?: 'draft' | 'published' | 'coming_soon'
          order_index?: number
          format?: string | null
          start_date?: string | null
          max_students?: number | null
          features?: Json | null
          price_cents?: number | null
          stripe_product_id?: string | null
          stripe_price_id?: string | null
          upsell_1to1?: boolean
        }
        Update: Partial<Database['public']['Tables']['courses']['Insert']>
        Relationships: []
      }
      modules: {
        Row: {
          id: string
          course_id: string
          title: string
          description: string | null
          video_url: string | null
          order_index: number
          is_bonus: boolean
          pdf_url: string | null
          tool_key: string | null
          slides: Json[] | null
          created_at: string
        }
        Insert: {
          course_id: string
          title: string
          description?: string | null
          video_url?: string | null
          order_index?: number
          is_bonus?: boolean
          pdf_url?: string | null
          tool_key?: string | null
          slides?: Json[] | null
        }
        Update: Partial<Database['public']['Tables']['modules']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'modules_course_id_fkey'
            columns: ['course_id']
            referencedRelation: 'courses'
            referencedColumns: ['id']
          }
        ]
      }
      module_progress: {
        Row: {
          id: string
          user_id: string
          module_id: string
          completed: boolean
          completed_at: string | null
        }
        Insert: {
          user_id: string
          module_id: string
          completed?: boolean
          completed_at?: string | null
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'module_progress_module_id_fkey'
            columns: ['module_id']
            referencedRelation: 'modules'
            referencedColumns: ['id']
          }
        ]
      }
      lessons: {
        Row: {
          id: string
          course_id: string
          module_id: string | null
          title: string
          description: string | null
          video_url: string | null
          duration_minutes: number
          order_index: number
          is_preview: boolean
          created_at: string
        }
        Insert: {
          course_id: string
          module_id?: string | null
          title: string
          description?: string | null
          video_url?: string | null
          duration_minutes?: number
          order_index?: number
          is_preview?: boolean
        }
        Update: Partial<Database['public']['Tables']['lessons']['Insert']>
        Relationships: [
          {
            foreignKeyName: 'lessons_course_id_fkey'
            columns: ['course_id']
            referencedRelation: 'courses'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'lessons_module_id_fkey'
            columns: ['module_id']
            referencedRelation: 'modules'
            referencedColumns: ['id']
          }
        ]
      }
      enrollments: {
        Row: {
          id: string
          user_id: string
          course_id: string
          enrolled_at: string
        }
        Insert: {
          user_id: string
          course_id: string
        }
        Update: never
        Relationships: [
          {
            foreignKeyName: 'enrollments_course_id_fkey'
            columns: ['course_id']
            referencedRelation: 'courses'
            referencedColumns: ['id']
          }
        ]
      }
      lesson_progress: {
        Row: {
          id: string
          user_id: string
          lesson_id: string
          completed: boolean
          completed_at: string | null
        }
        Insert: {
          user_id: string
          lesson_id: string
          completed?: boolean
          completed_at?: string | null
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey'
            columns: ['lesson_id']
            referencedRelation: 'lessons'
            referencedColumns: ['id']
          }
        ]
      }
      posts: {
        Row: {
          id: string
          title: string
          slug: string
          content: string
          excerpt: string | null
          linkedin_url: string | null
          cover_image: string | null
          status: 'draft' | 'published'
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          title: string
          slug: string
          content: string
          excerpt?: string | null
          linkedin_url?: string | null
          cover_image?: string | null
          status?: 'draft' | 'published'
          published_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['posts']['Insert']>
        Relationships: []
      }
      rate_limits: {
        Row: { key: string; hits: string[]; expires_at: string }
        Insert: { key: string; hits?: string[]; expires_at: string }
        Update: Partial<Database['public']['Tables']['rate_limits']['Insert']>
        Relationships: []
      }
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          stores: string | null
          audience: string
          message: string
          campaign: string | null
          ad_click_type: string | null
          ad_click_id: string | null
          created_at: string
        }
        Insert: {
          name: string
          email: string
          phone?: string | null
          stores?: string | null
          audience: string
          message: string
          campaign?: string | null
          ad_click_type?: string | null
          ad_click_id?: string | null
        }
        Update: Partial<Database['public']['Tables']['contact_messages']['Insert']>
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          email: string
          source: string
          created_at: string
        }
        Insert: {
          email: string
          source?: string
        }
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
        Relationships: []
      }
      purchases: {
        Row: {
          id: string
          user_id: string
          course_id: string
          stripe_session_id: string
          stripe_payment_intent_id: string | null
          amount_cents: number
          currency: string
          status: 'pending' | 'completed' | 'refunded'
          customer_email: string | null
          access_email_sent_at: string | null
          kpi_1to1_email_sent_at: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          course_id: string
          stripe_session_id: string
          stripe_payment_intent_id?: string | null
          amount_cents: number
          currency?: string
          status?: 'pending' | 'completed' | 'refunded'
          customer_email?: string | null
          access_email_sent_at?: string | null
          kpi_1to1_email_sent_at?: string | null
        }
        Update: {
          status?: 'pending' | 'completed' | 'refunded'
          stripe_payment_intent_id?: string | null
          access_email_sent_at?: string | null
          kpi_1to1_email_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'purchases_course_id_fkey'
            columns: ['course_id']
            referencedRelation: 'courses'
            referencedColumns: ['id']
          }
        ]
      }
      newsletter_subscribers: {
        Row: {
          id: string
          email: string
          status: 'pending' | 'subscribed' | 'unsubscribed'
          consent_source: string
          consent_text: string
          consent_ip: string | null
          stripe_session_id: string | null
          confirm_token: string
          confirm_token_expires_at: string | null
          unsubscribe_token: string
          confirmed_at: string | null
          unsubscribed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          email: string
          status?: 'pending' | 'subscribed' | 'unsubscribed'
          consent_source?: string
          consent_text: string
          consent_ip?: string | null
          stripe_session_id?: string | null
          confirm_token?: string
          confirm_token_expires_at?: string | null
          unsubscribe_token?: string
          confirmed_at?: string | null
          unsubscribed_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['newsletter_subscribers']['Insert']> & {
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          id: string
          user_id: string
          course_id: string
          code: string
          issued_at: string
        }
        Insert: {
          user_id: string
          course_id: string
          code: string
          issued_at?: string
        }
        Update: never
        Relationships: [
          {
            foreignKeyName: 'certificates_course_id_fkey'
            columns: ['course_id']
            referencedRelation: 'courses'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      check_rate_limit: {
        Args: { p_key: string; p_max: number; p_window_seconds: number }
        Returns: boolean
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
