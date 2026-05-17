export interface PersonalColorResult {
  disclaimer: string;
  summary: string;
  tone_direction: "warm" | "cool" | "neutral";
  season_type: "봄 웜톤" | "여름 쿨톤" | "가을 웜톤" | "겨울 쿨톤" | "중립톤";
  sub_type: string;
  confidence: number;
  analysis: {
    skin_tone: string;
    brightness: string;
    saturation: string;
    contrast: string;
    overall_impression: string;
  };
  recommended_colors: Array<{
    name: string;
    hex: string;
    reason: string;
  }>;
  avoid_colors: Array<{
    name: string;
    hex: string;
    reason: string;
  }>;
  makeup_recommendations: {
    lip: string[];
    blush: string[];
    eyeshadow: string[];
  };
  hair_recommendations: string[];
  fashion_recommendations: string[];
  style_tip: string;
  photo_quality_note: string;
}
