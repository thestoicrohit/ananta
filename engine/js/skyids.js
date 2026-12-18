// skyids.js — the topics that can be found in the real sky (kept apart so cards and Ask need not load the view)
import { NAKSHATRA_IDS } from "./sky.js";
export const SKY_IDS = new Set(["surya", "chandra", "mangala", "budha", "brihaspati", "shukra", "shani", "rahu", "ketu", ...NAKSHATRA_IDS,
  "marichi", "vasishtha", "angiras", "atri", "pulastya", "pulaha", "kratu", "dhruva", "agastya", "trishanku"]);
