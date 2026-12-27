export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          description: string;
          name: string;
          slug: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          description?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      materials: {
        Row: {
          name: string;
          slug: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          alt_text: string | null;
          created_at: string;
          id: string;
          product_id: string;
          sort_order: number;
          storage_path: string;
        };
        ComputedFields: never;
        Insert: {
          alt_text?: string | null;
          created_at?: string;
          id?: string;
          product_id: string;
          sort_order?: number;
          storage_path: string;
        };
        Update: {
          alt_text?: string | null;
          created_at?: string;
          id?: string;
          product_id?: string;
          sort_order?: number;
          storage_path?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_materials: {
        Row: {
          material_slug: string;
          product_id: string;
        };
        ComputedFields: never;
        Insert: {
          material_slug: string;
          product_id: string;
        };
        Update: {
          material_slug?: string;
          product_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_materials_material_slug_fkey";
            columns: ["material_slug"];
            isOneToOne: false;
            referencedRelation: "materials";
            referencedColumns: ["slug"];
          },
          {
            foreignKeyName: "product_materials_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          sort_order: number;
          stock: number;
          value: string | null;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          product_id: string;
          sort_order?: number;
          stock?: number;
          value?: string | null;
        };
        Update: {
          id?: string;
          product_id?: string;
          sort_order?: number;
          stock?: number;
          value?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          category_slug: string | null;
          created_at: string;
          description: string | null;
          dimensions: string | null;
          id: string;
          is_published: boolean;
          option_name: string | null;
          price_czk: number | null;
          published_at: string | null;
          seller_id: string;
          slug: string;
          subcategory_slug: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category_slug?: string | null;
          created_at?: string;
          description?: string | null;
          dimensions?: string | null;
          id?: string;
          is_published?: boolean;
          option_name?: string | null;
          price_czk?: number | null;
          published_at?: string | null;
          seller_id: string;
          slug: string;
          subcategory_slug?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          category_slug?: string | null;
          created_at?: string;
          description?: string | null;
          dimensions?: string | null;
          id?: string;
          is_published?: boolean;
          option_name?: string | null;
          price_czk?: number | null;
          published_at?: string | null;
          seller_id?: string;
          slug?: string;
          subcategory_slug?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "seller_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_subcategory_fkey";
            columns: ["category_slug", "subcategory_slug"];
            isOneToOne: false;
            referencedRelation: "subcategories";
            referencedColumns: ["category_slug", "slug"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          terms_accepted_at: string | null;
          terms_version: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name?: string | null;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          terms_accepted_at?: string | null;
          terms_version?: string | null;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          terms_accepted_at?: string | null;
          terms_version?: string | null;
        };
        Relationships: [];
      };
      seller_profiles: {
        Row: {
          address_city: string | null;
          address_postal_code: string | null;
          address_street: string | null;
          approved_at: string | null;
          city: string | null;
          company_number: string | null;
          contact_email: string | null;
          craft: string | null;
          created_at: string;
          description: string | null;
          id: string;
          logo_path: string | null;
          name: string;
          owner_id: string;
          quote: string | null;
          rejection_reason: string | null;
          slug: string;
          status: Database["public"]["Enums"]["seller_status"];
          submitted_at: string;
          updated_at: string;
          workshop_path: string | null;
        };
        ComputedFields: never;
        Insert: {
          address_city?: string | null;
          address_postal_code?: string | null;
          address_street?: string | null;
          approved_at?: string | null;
          city?: string | null;
          company_number?: string | null;
          contact_email?: string | null;
          craft?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          logo_path?: string | null;
          name: string;
          owner_id: string;
          quote?: string | null;
          rejection_reason?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["seller_status"];
          submitted_at?: string;
          updated_at?: string;
          workshop_path?: string | null;
        };
        Update: {
          address_city?: string | null;
          address_postal_code?: string | null;
          address_street?: string | null;
          approved_at?: string | null;
          city?: string | null;
          company_number?: string | null;
          contact_email?: string | null;
          craft?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          logo_path?: string | null;
          name?: string;
          owner_id?: string;
          quote?: string | null;
          rejection_reason?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["seller_status"];
          submitted_at?: string;
          updated_at?: string;
          workshop_path?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "seller_profiles_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      seller_reviews: {
        Row: {
          created_at: string;
          decision: Database["public"]["Enums"]["seller_status"];
          id: string;
          reason: string | null;
          reviewed_by: string | null;
          seller_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          decision: Database["public"]["Enums"]["seller_status"];
          id?: string;
          reason?: string | null;
          reviewed_by?: string | null;
          seller_id: string;
        };
        Update: {
          created_at?: string;
          decision?: Database["public"]["Enums"]["seller_status"];
          id?: string;
          reason?: string | null;
          reviewed_by?: string | null;
          seller_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "seller_reviews_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "seller_reviews_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "seller_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      subcategories: {
        Row: {
          category_slug: string;
          name: string;
          slug: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          category_slug: string;
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          category_slug?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: "subcategories_category_slug_fkey";
            columns: ["category_slug"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["slug"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      current_user_can_upload: { Args: Record<PropertyKey, never>; Returns: boolean };
      get_search_words: { Args: { p_query: string }; Returns: string[] };
      get_seller_private_details: {
        Args: { p_seller_id: string };
        Returns: {
          address_city: string;
          address_postal_code: string;
          address_street: string;
          company_number: string;
          contact_email: string;
        }[];
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      match_search_word: { Args: { p_text: string; p_word: string }; Returns: number };
      normalize_search_text: { Args: { p_text: string }; Returns: string };
      owns_approved_seller: { Args: { p_seller_id: string }; Returns: boolean };
      resubmit_seller_application: { Args: Record<PropertyKey, never>; Returns: undefined };
      review_seller: {
        Args: {
          p_reason?: string;
          p_seller_id: string;
          p_status: Database["public"]["Enums"]["seller_status"];
          p_updated_at: string;
        };
        Returns: undefined;
      };
      save_product: {
        Args: {
          p_category_slug?: string;
          p_description?: string;
          p_dimensions?: string;
          p_materials: string[];
          p_option_name?: string;
          p_price_czk?: number;
          p_product_id?: string;
          p_subcategory_slug?: string;
          p_title: string;
          p_variants: Json;
        };
        Returns: string;
      };
      search_products: {
        Args: {
          p_category?: string;
          p_page?: number;
          p_page_size?: number;
          p_query?: string;
          p_sort?: string;
        };
        Returns: {
          categories: string[];
          page: number;
          slugs: string[];
          total: number;
        }[];
      };
      search_sellers: { Args: { p_limit?: number; p_query: string }; Returns: string[] };
      set_product_published: {
        Args: { p_product_id: string; p_published: boolean };
        Returns: undefined;
      };
      sort_product_images: {
        Args: { p_image_ids: string[]; p_product_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      seller_status: "pending" | "approved" | "rejected";
      user_role: "buyer" | "seller" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      seller_status: ["pending", "approved", "rejected"],
      user_role: ["buyer", "seller", "admin"],
    },
  },
} as const;
