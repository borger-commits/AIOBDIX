import { Source } from "./types.js";
export const isProd = process.env.NODE_ENV === "production";
export const port = process.env.PORT ? +process.env.PORT : 7001;
export const ADDONNAME = "FTPBD";
export const TIMEOUT = 100000;
// * English, Dual Audio
const FTP2: Source[] = [
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies",
    category: "en",
    type: "movies",
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/Dual-Audio",
    category: "en",
    type: "movies",
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/Dual-Audio/2015-&-Before",
    category: "en",
    type: "movies",
    before: 2015,
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/English-Movies-4K",
    category: "en",
    type: "movies",
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/English-Movies-4K/4K-Film-Series",
    category: "en",
    type: "movies",
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/English-Movies-4K/(2018)-&-Before",
    category: "en",
    type: "movies",
    before: 2018,
  },
  {
    root: "https://server2.ftpbd.net",
    subpath: "/FTP-2/English%20Movies/IMDB-TOP-250",
    category: "en",
    type: "movies",
  },
  {
    root: "https://server2.ftpbd.net",
    isCollectionBased: true,
    subpath: "/FTP-2/English%20Movies/Movie-Series-Collection",
    category: "en",
    type: "movies",
  },
];

//  * Hindi, south indian, bangla, forein, dual audio
const FTP3: Source[] = [
  // * series
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Hindi TV Series",
    category: "hi",
    type: "series",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/South Indian TV Serias",
    category: "Others",
    type: "series",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Bangla Collection/BANGLA/Web-Series/",
    category: "bn",
    type: "series",
  },

  // * movies
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Hindi%20Movies",
    category: "hi",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Hindi%20Movies/Hindi-4K-Movies",
    category: "hi",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Bangla Collection/BANGLA/Kolkata-Bangla-Movies/",
    category: "bn",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/South%20Indian%20Movies/",
    category: "Others",
    type: "movies",
  },

  // * Foreign language dir
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Arabic-Language",
    category: "ar",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Brazilian-Movie",
    category: "pt-BR",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Chinese-Language",
    category: "zh",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Denmark-Movies",
    category: "da",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Dutch-Language",
    category: "nl",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/French-Language",
    category: "fr",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/German-Language",
    category: "de",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Hong-Kong",
    category: "zh-HK",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Indonesian-Movie",
    category: "id",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Iranian-Movies",
    category: "fa",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Italian-Movie",
    category: "it",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Japanese-Language",
    category: "ja",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Korean-Language",
    category: "ko",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Mexico-Language",
    category: "es-MX",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Norwegian-Language",
    category: "no",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Other-Language",
    category: "Others",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Pakistani-Language",
    category: "ur",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Polish-Language",
    category: "pl",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Portuguese-Language",
    category: "pt",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Russian-Language",
    category: "ru",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Spanish-Language",
    category: "es",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Swedish-Language",
    category: "sv",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Taiwan",
    category: "zh-TW",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Thai-Language",
    category: "th",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Turkish-Language",
    category: "tr",
    type: "movies",
  },
  {
    root: "https://server3.ftpbd.net",
    subpath: "/FTP-3/Foreign Language Movies/Vietnamese-Language",
    category: "vi",
    type: "movies",
  },
];

const FTP4: Source[] = []; // ! Too slow

const FTP5: Source[] = [
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies",
    category: "Animation",
    type: "movies",
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies/4K Movies",
    category: "Animation",
    type: "movies",
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies/(2000) & Before",
    category: "Animation",
    type: "movies",
    before: 2000,
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies/Dual Audio",
    category: "Animation",
    type: "movies",
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies/Dual Audio/2024 & Before",
    category: "Animation",
    type: "movies",
    before: 2024,
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Animation Movies/Movie-Series-Collection",
    category: "Animation",
    isCollectionBased: true,
    type: "movies",
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Anime--Cartoon-TV-Series",
    category: "Animation",
    type: "series",
  },
  {
    root: "https://server5.ftpbd.net",
    subpath: "/FTP-5/Documentary/",
    category: "Documentary",
    type: "any",
  },
];

const FTP7: Source[] = [
  {
    root: "https://server7.ftpbd.net",
    subpath: "/FTP-7/WWE Wrestling",
    category: "Others",
    type: "movies",
  },
  {
    root: "https://server7.ftpbd.net",
    subpath: "/FTP-7/Awards--TV-Shows",
    category: "Reality",
    type: "series",
  },
];

export const SOURCES = [...FTP2, ...FTP3, ...FTP5, ...FTP7];
