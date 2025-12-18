export type SoupTheme = 'clear' | 'sour';
export type DeliveryType = 'public' | 'private';
export type CookingMethod = 'boiled' | 'fried' | 'steamed';

export interface Dumpling {
  id: string;
  ingredients: string[];
  cooking_method: CookingMethod;
  content: string;
  emotion_summary: string;
  display_content: string;
  delivery_type: DeliveryType;
  theme: SoupTheme;
  likes: number;
  is_system: boolean;
  created_at: string;
  image_url?: string;
}

export interface DumplingBowlProps {
  dumplings: Dumpling[];
  theme: SoupTheme;
  onDumplingClick: (dumpling: Dumpling) => void;
  onRefresh: () => void;
  isLoading: boolean;
}
