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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      characters: {
        Row: {
          aliases: string[]
          allegiances: string[]
          birth_place: string | null
          birth_year: number | null
          birth_year_approx: boolean
          book_appearances: string[]
          canon: Database["public"]["Enums"]["canon_status"]
          culture: string | null
          death_place: string | null
          death_revealed_in: number | null
          death_year: number | null
          death_year_approx: boolean
          fate: string | null
          fate_note: string | null
          father_id: number | null
          gender: Database["public"]["Enums"]["gender"]
          house_id: number | null
          id: number
          is_alive_in_books: boolean | null
          is_bastard: boolean
          is_local_monarch: boolean
          is_lord: boolean
          is_pov: boolean
          is_westeros_monarch: boolean
          legacy_sheet_id: number | null
          mother_id: number | null
          name: string
          notes: string | null
          portrait_url: string | null
          slug: string
          sources: string[]
          story_until: number
          summary: string | null
          sword_id: number | null
          titles: string[]
          tv_only_titles: string[]
          wiki_url: string | null
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          allegiances?: string[]
          birth_place?: string | null
          birth_year?: number | null
          birth_year_approx?: boolean
          book_appearances?: string[]
          canon?: Database["public"]["Enums"]["canon_status"]
          culture?: string | null
          death_place?: string | null
          death_revealed_in?: number | null
          death_year?: number | null
          death_year_approx?: boolean
          fate?: string | null
          fate_note?: string | null
          father_id?: number | null
          gender?: Database["public"]["Enums"]["gender"]
          house_id?: number | null
          id?: never
          is_alive_in_books?: boolean | null
          is_bastard?: boolean
          is_local_monarch?: boolean
          is_lord?: boolean
          is_pov?: boolean
          is_westeros_monarch?: boolean
          legacy_sheet_id?: number | null
          mother_id?: number | null
          name: string
          notes?: string | null
          portrait_url?: string | null
          slug: string
          sources?: string[]
          story_until?: number
          summary?: string | null
          sword_id?: number | null
          titles?: string[]
          tv_only_titles?: string[]
          wiki_url?: string | null
        }
        Update: {
          aliases?: string[]
          allegiances?: string[]
          birth_place?: string | null
          birth_year?: number | null
          birth_year_approx?: boolean
          book_appearances?: string[]
          canon?: Database["public"]["Enums"]["canon_status"]
          culture?: string | null
          death_place?: string | null
          death_revealed_in?: number | null
          death_year?: number | null
          death_year_approx?: boolean
          fate?: string | null
          fate_note?: string | null
          father_id?: number | null
          gender?: Database["public"]["Enums"]["gender"]
          house_id?: number | null
          id?: never
          is_alive_in_books?: boolean | null
          is_bastard?: boolean
          is_local_monarch?: boolean
          is_lord?: boolean
          is_pov?: boolean
          is_westeros_monarch?: boolean
          legacy_sheet_id?: number | null
          mother_id?: number | null
          name?: string
          notes?: string | null
          portrait_url?: string | null
          slug?: string
          sources?: string[]
          story_until?: number
          summary?: string | null
          sword_id?: number | null
          titles?: string[]
          tv_only_titles?: string[]
          wiki_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "characters_father_id_fkey"
            columns: ["father_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_mother_id_fkey"
            columns: ["mother_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_sword_id_fkey"
            columns: ["sword_id"]
            isOneToOne: false
            referencedRelation: "swords"
            referencedColumns: ["id"]
          },
        ]
      }
      dragon_riders: {
        Row: {
          character_id: number
          dragon_id: number
          from_year: number | null
          to_year: number | null
        }
        ComputedFields: never
        Insert: {
          character_id: number
          dragon_id: number
          from_year?: number | null
          to_year?: number | null
        }
        Update: {
          character_id?: number
          dragon_id?: number
          from_year?: number | null
          to_year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "dragon_riders_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dragon_riders_dragon_id_fkey"
            columns: ["dragon_id"]
            isOneToOne: false
            referencedRelation: "dragons"
            referencedColumns: ["id"]
          },
        ]
      }
      dragons: {
        Row: {
          canon: Database["public"]["Enums"]["canon_status"]
          colors: string | null
          death_place: string | null
          death_year: number | null
          hatched_year: number | null
          id: number
          name: string
          slug: string
          sources: string[]
          summary: string | null
          wiki_url: string | null
        }
        ComputedFields: never
        Insert: {
          canon?: Database["public"]["Enums"]["canon_status"]
          colors?: string | null
          death_place?: string | null
          death_year?: number | null
          hatched_year?: number | null
          id?: never
          name: string
          slug: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
        }
        Update: {
          canon?: Database["public"]["Enums"]["canon_status"]
          colors?: string | null
          death_place?: string | null
          death_year?: number | null
          hatched_year?: number | null
          id?: never
          name?: string
          slug?: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
        }
        Relationships: []
      }
      eras: {
        Row: {
          end_year: number | null
          id: number
          name: string
          slug: string
          sort: number
          start_year: number | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          end_year?: number | null
          id?: never
          name: string
          slug: string
          sort?: number
          start_year?: number | null
          summary?: string | null
        }
        Update: {
          end_year?: number | null
          id?: never
          name?: string
          slug?: string
          sort?: number
          start_year?: number | null
          summary?: string | null
        }
        Relationships: []
      }
      event_participants: {
        Row: {
          character_id: number | null
          event_id: number
          house_id: number | null
          role: string | null
          side: string | null
        }
        ComputedFields: never
        Insert: {
          character_id?: number | null
          event_id: number
          house_id?: number | null
          role?: string | null
          side?: string | null
        }
        Update: {
          character_id?: number | null
          event_id?: number
          house_id?: number | null
          role?: string | null
          side?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_participants_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_participants_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          canon: Database["public"]["Enums"]["canon_status"]
          end_year: number | null
          era_id: number | null
          id: number
          importance: number
          kind: Database["public"]["Enums"]["event_kind"]
          location: string | null
          location_id: number | null
          name: string
          outcome: string | null
          parent_event_id: number | null
          revealed_in: number
          slug: string
          sources: string[]
          summary: string | null
          wiki_url: string | null
          year: number | null
          year_approx: boolean
        }
        ComputedFields: never
        Insert: {
          canon?: Database["public"]["Enums"]["canon_status"]
          end_year?: number | null
          era_id?: number | null
          id?: never
          importance?: number
          kind?: Database["public"]["Enums"]["event_kind"]
          location?: string | null
          location_id?: number | null
          name: string
          outcome?: string | null
          parent_event_id?: number | null
          revealed_in?: number
          slug: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
          year?: number | null
          year_approx?: boolean
        }
        Update: {
          canon?: Database["public"]["Enums"]["canon_status"]
          end_year?: number | null
          era_id?: number | null
          id?: never
          importance?: number
          kind?: Database["public"]["Enums"]["event_kind"]
          location?: string | null
          location_id?: number | null
          name?: string
          outcome?: string | null
          parent_event_id?: number | null
          revealed_in?: number
          slug?: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
          year?: number | null
          year_approx?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "events_era_id_fkey"
            columns: ["era_id"]
            isOneToOne: false
            referencedRelation: "eras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_parent_event_id_fkey"
            columns: ["parent_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          created_at: string
          id: number
          message: string
          page: string | null
          sender: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          message: string
          page?: string | null
          sender: string
        }
        Update: {
          created_at?: string
          id?: never
          message?: string
          page?: string | null
          sender?: string
        }
        Relationships: []
      }
      houses: {
        Row: {
          ancestral_weapon: string | null
          blazon: string | null
          cadet_of_house_id: number | null
          colors: string[]
          culture: string | null
          founded: string | null
          founder_id: number | null
          id: number
          is_extinct: boolean
          is_great: boolean
          is_royal: boolean
          legacy_sheet_id: number | null
          name: string
          notes: string | null
          overlord_house_id: number | null
          region_id: number | null
          religion: string | null
          seat: string | null
          seat_location_id: number | null
          sigil: string | null
          sigil_image_url: string | null
          slug: string
          sources: string[]
          story_until: number
          summary: string | null
          titles: string[]
          wiki_url: string | null
          words: string | null
          words_are_unofficial: boolean
        }
        ComputedFields: never
        Insert: {
          ancestral_weapon?: string | null
          blazon?: string | null
          cadet_of_house_id?: number | null
          colors?: string[]
          culture?: string | null
          founded?: string | null
          founder_id?: number | null
          id?: never
          is_extinct?: boolean
          is_great?: boolean
          is_royal?: boolean
          legacy_sheet_id?: number | null
          name: string
          notes?: string | null
          overlord_house_id?: number | null
          region_id?: number | null
          religion?: string | null
          seat?: string | null
          seat_location_id?: number | null
          sigil?: string | null
          sigil_image_url?: string | null
          slug: string
          sources?: string[]
          story_until?: number
          summary?: string | null
          titles?: string[]
          wiki_url?: string | null
          words?: string | null
          words_are_unofficial?: boolean
        }
        Update: {
          ancestral_weapon?: string | null
          blazon?: string | null
          cadet_of_house_id?: number | null
          colors?: string[]
          culture?: string | null
          founded?: string | null
          founder_id?: number | null
          id?: never
          is_extinct?: boolean
          is_great?: boolean
          is_royal?: boolean
          legacy_sheet_id?: number | null
          name?: string
          notes?: string | null
          overlord_house_id?: number | null
          region_id?: number | null
          religion?: string | null
          seat?: string | null
          seat_location_id?: number | null
          sigil?: string | null
          sigil_image_url?: string | null
          slug?: string
          sources?: string[]
          story_until?: number
          summary?: string | null
          titles?: string[]
          wiki_url?: string | null
          words?: string | null
          words_are_unofficial?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "houses_cadet_of_house_id_fkey"
            columns: ["cadet_of_house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "houses_founder_id_fkey"
            columns: ["founder_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "houses_overlord_house_id_fkey"
            columns: ["overlord_house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "houses_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "houses_seat_location_id_fkey"
            columns: ["seat_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_steps: {
        Row: {
          book: number
          character_id: number
          id: number
          note: string
          place: string
          place_name: string
          seq: number
          x: number
          y: number
        }
        ComputedFields: never
        Insert: {
          book: number
          character_id: number
          id?: never
          note: string
          place: string
          place_name: string
          seq: number
          x: number
          y: number
        }
        Update: {
          book?: number
          character_id?: number
          id?: never
          note?: string
          place?: string
          place_name?: string
          seq?: number
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "journey_steps_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          id: number
          kind: Database["public"]["Enums"]["location_kind"]
          name: string
          region_id: number | null
          slug: string
          summary: string | null
          wiki_url: string | null
        }
        ComputedFields: never
        Insert: {
          id?: never
          kind?: Database["public"]["Enums"]["location_kind"]
          name: string
          region_id?: number | null
          slug: string
          summary?: string | null
          wiki_url?: string | null
        }
        Update: {
          id?: never
          kind?: Database["public"]["Enums"]["location_kind"]
          name?: string
          region_id?: number | null
          slug?: string
          summary?: string | null
          wiki_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      marriages: {
        Row: {
          character_id: number
          id: number
          spouse_id: number | null
          spouse_name: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          character_id: number
          id?: never
          spouse_id?: number | null
          spouse_name?: string | null
          year?: number | null
        }
        Update: {
          character_id?: number
          id?: never
          spouse_id?: number | null
          spouse_name?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "marriages_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marriages_spouse_id_fkey"
            columns: ["spouse_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          capital: string | null
          id: number
          name: string
          slug: string
          sort: number
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          capital?: string | null
          id?: never
          name: string
          slug: string
          sort?: number
          summary?: string | null
        }
        Update: {
          capital?: string | null
          id?: never
          name?: string
          slug?: string
          sort?: number
          summary?: string | null
        }
        Relationships: []
      }
      sources: {
        Row: {
          code: string
          kind: string
          published_year: number | null
          sort: number
          title: string
        }
        ComputedFields: never
        Insert: {
          code: string
          kind: string
          published_year?: number | null
          sort?: number
          title: string
        }
        Update: {
          code?: string
          kind?: string
          published_year?: number | null
          sort?: number
          title?: string
        }
        Relationships: []
      }
      sword_wielders: {
        Row: {
          character_id: number
          from_year: number | null
          sword_id: number
          to_year: number | null
        }
        ComputedFields: never
        Insert: {
          character_id: number
          from_year?: number | null
          sword_id: number
          to_year?: number | null
        }
        Update: {
          character_id?: number
          from_year?: number | null
          sword_id?: number
          to_year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sword_wielders_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sword_wielders_sword_id_fkey"
            columns: ["sword_id"]
            isOneToOne: false
            referencedRelation: "swords"
            referencedColumns: ["id"]
          },
        ]
      }
      swords: {
        Row: {
          canon: Database["public"]["Enums"]["canon_status"]
          house_id: number | null
          id: number
          is_valyrian_steel: boolean
          legacy_sheet_id: number | null
          name: string
          reforged_from_id: number | null
          slug: string
          sources: string[]
          summary: string | null
          wiki_url: string | null
        }
        ComputedFields: never
        Insert: {
          canon?: Database["public"]["Enums"]["canon_status"]
          house_id?: number | null
          id?: never
          is_valyrian_steel?: boolean
          legacy_sheet_id?: number | null
          name: string
          reforged_from_id?: number | null
          slug: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
        }
        Update: {
          canon?: Database["public"]["Enums"]["canon_status"]
          house_id?: number | null
          id?: never
          is_valyrian_steel?: boolean
          legacy_sheet_id?: number | null
          name?: string
          reforged_from_id?: number | null
          slug?: string
          sources?: string[]
          summary?: string | null
          wiki_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "swords_house_id_fkey"
            columns: ["house_id"]
            isOneToOne: false
            referencedRelation: "houses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "swords_reforged_from_id_fkey"
            columns: ["reforged_from_id"]
            isOneToOne: false
            referencedRelation: "swords"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      canon_status: "books" | "books_disputed" | "tv_only"
      event_kind:
        | "war"
        | "battle"
        | "rebellion"
        | "coronation"
        | "reign"
        | "founding"
        | "conquest"
        | "catastrophe"
        | "wedding"
        | "tournament"
        | "death"
        | "birth"
        | "treaty"
        | "migration"
        | "other"
      gender: "male" | "female" | "unknown"
      location_kind:
        | "region"
        | "castle"
        | "city"
        | "town"
        | "island"
        | "ruin"
        | "landmark"
        | "other"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      canon_status: ["books", "books_disputed", "tv_only"],
      event_kind: [
        "war",
        "battle",
        "rebellion",
        "coronation",
        "reign",
        "founding",
        "conquest",
        "catastrophe",
        "wedding",
        "tournament",
        "death",
        "birth",
        "treaty",
        "migration",
        "other",
      ],
      gender: ["male", "female", "unknown"],
      location_kind: [
        "region",
        "castle",
        "city",
        "town",
        "island",
        "ruin",
        "landmark",
        "other",
      ],
    },
  },
} as const

