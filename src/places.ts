export type Place = {
  id: string;
  name: string;
  address: string;
  street: number;
  note?: string;
};

export const PLACES: Place[] = [
  {
    id: "friday-night",
    name: "CYP Friday night (standing page)",
    address: "163 East 67th Street, New York, NY",
    street: 67,
    note: "This week's event page may say 164 East 68th Street instead.",
  },
  {
    id: "park-east",
    name: "Park East",
    address: "164 East 68th Street, New York, NY",
    street: 68,
  },
  {
    id: "chabad",
    name: "Chabad Young Professionals UES",
    address: "419 East 77th Street, New York, NY",
    street: 77,
  },
];

export function mapsLinks(query: string): { google: string; apple: string } {
  const q = encodeURIComponent(query);
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${q}`,
    apple: `https://maps.apple.com/?q=${q}`,
  };
}

export function findPlace(idOrName: string): Place | null {
  const needle = idOrName.trim().toLowerCase();
  return (
    PLACES.find((place) => place.id === needle || place.name.toLowerCase() === needle) ??
    PLACES.find((place) => place.name.toLowerCase().includes(needle) || place.id.includes(needle)) ??
    null
  );
}

/** Rough Upper East Side grid estimate. Not turn-by-turn directions. */
export function eastSideWalk(fromStreet: number, toStreet: number): { blocks: number; minutes: number; note: string } {
  const blocks = Math.abs(fromStreet - toStreet);
  return {
    blocks,
    minutes: Math.max(8, blocks + 4),
    note: "About a minute per north-south block, plus a few minutes to get out the door. Crossing avenues is extra. This is not directions.",
  };
}
