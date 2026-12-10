import type { Design, Item } from "./bouquet-design-types";
import assets from "./material-image-catalog.json";
import { rackMaterials } from "../../shared/rack-materials";

const names = [
  "핑크 거베라",
  "해바라기",
  "화이트 히아신스",
  "버들강아지",
  "연두 잎가지",
  "크라프트 콘",
  "라임 메시 콘",
  "블랙 메시 콘",
  "크림 메시 콘",
  "Dear Mom 백",
  "Dear Dad 백",
];
const ids = [
  "f_gerbera",
  "f_sunflower",
  "f_lily",
  "f_willow",
  "f_sprig",
  "w_kraft",
  "w_lime",
  "w_black",
  "w_cream",
  "w_mom",
  "w_dad",
];
const prices = [
  3000, 3500, 3000, 2000, 1500, 3000, 4000, 4500, 4500, 3500, 3500,
];
export const sample = [...ids.map((id, i) => ({
  id,
  name: names[i],
  price: prices[i],
  available: true,
  category: id.startsWith("f_") ? "FLOWER" : "WRAPPING",
})), ...rackMaterials.map(item => ({ ...item, available: true }))];
const paperNames: Record<string, string> = {
  w_kraft: "크라프트", w_lime: "민트 그린", w_black: "블랙 도트",
  w_cream: "아이보리 도트", w_mom: "핑크 체크", w_dad: "버건디 크림",
  w_green_check: "연두색 체크무늬 꽃 포장지",
};
export const sizedPapers = new Set(Object.keys(paperNames));
export const img = (id: string) => {
  if (sizedPapers.has(id)) return `/atelier/${id}-M.webp`;
  if (ids.includes(id) || rackMaterials.some(item => item.id === id)) return `/atelier/${id}.webp`;
  return String((assets as Record<string, (string | number)[]>)[id]?.[0] || "");
};
export const withPaperName = (item: Item) => ({ ...item, name: paperNames[item.id] ?? item.name });
export const paperImage = (design: Design) => sizedPapers.has(design.wrapping)
  ? `/atelier/${design.wrapping}-${design.size}.webp`
  : img(design.wrapping);
