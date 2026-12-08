type Genre = "Documentary" | "Reality" | "Animation";
type Lang =
  | "hi"
  | "bn"
  | "en"
  | "ta"
  | "te"
  | "kn"
  | "ml"
  | "ar"
  | "pt-BR"
  | "zh"
  | "da"
  | "nl"
  | "fr"
  | "de"
  | "zh-HK"
  | "id"
  | "fa"
  | "it"
  | "ja"
  | "ko"
  | "es-MX"
  | "no"
  | "ur"
  | "pl"
  | "pt"
  | "ru"
  | "es"
  | "sv"
  | "zh-TW"
  | "th"
  | "tr"
  | "vi";

export type Source = {
  root: string;
  subpath: string;
  category: Genre | Lang | "Others";
  isYearBased?: Boolean;
  isCollectionBased?: Boolean;
  before?: number;

  type: "movies" | "series" | "any";
};
