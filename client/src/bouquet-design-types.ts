export type Flower = {
  id: string;
  catalogId: string;
  x: number;
  y: number;
  length: number;
  rotation: number;
  layer: number;
};
export type Design = {
  name: string;
  size: "S" | "M" | "L";
  wrapping: string;
  ribbon?: string | null;
  elements: Flower[];
};
export type Item = {
  id: string;
  name: string;
  category: string;
  price: number;
  available: boolean;
};
