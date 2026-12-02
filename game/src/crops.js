// The eight crops of the Hollow and what makes each worth planting: days to ripen, whether it
// regrows, how much each season suits it (fit), what it takes from the soil and what the market
// pays. A fit of 0 in winter means frost kills it; kale is the one winter-hardy crop.
export const CROPS = [
  { id: 'radish', name: 'Radish', seed: 8, price: 24, yield: 1, days: 3, regrow: 0, fit: [1, 0.6, 1, 0], drain: 12, color: '#d8345a', leaf: '#5aa63c', note: 'Ripe in just 3 days' },
  { id: 'lettuce', name: 'Lettuce', seed: 12, price: 38, yield: 1, days: 4, regrow: 0, fit: [1, 0.4, 0.9, 0], drain: 12, color: '#8fd45a', leaf: '#6fbf3f', note: 'Cool-season leaves' },
  { id: 'pea', name: 'Pea', seed: 14, price: 20, yield: 2, days: 5, regrow: 2, fit: [1, 0.5, 0.6, 0], drain: -25, color: '#7fd04a', leaf: '#3f9a3a', note: 'Feeds soil, pods every 2d' },
  { id: 'strawberry', name: 'Strawberry', seed: 30, price: 30, yield: 2, days: 6, regrow: 2, fit: [1, 0.9, 0.4, 0], drain: 15, color: '#e0293f', leaf: '#3f8f3a', note: 'Sweet, picks every 2d' },
  { id: 'tomato', name: 'Tomato', seed: 26, price: 40, yield: 2, days: 7, regrow: 3, fit: [0.4, 1, 0.6, 0], drain: 25, color: '#e5452b', leaf: '#3f8a3a', note: 'Summer vine, fruit every 3d' },
  { id: 'carrot', name: 'Carrot', seed: 16, price: 56, yield: 1, days: 6, regrow: 0, fit: [0.8, 0.4, 1, 0], drain: 20, color: '#f08a24', leaf: '#4aa83a', note: 'Autumn favourite' },
  { id: 'pumpkin', name: 'Pumpkin', seed: 44, price: 210, yield: 1, days: 12, regrow: 0, fit: [0.4, 0.9, 1, 0], drain: 35, color: '#e57a1c', leaf: '#4a8f35', note: 'Slow, heavy, big payoff' },
  { id: 'kale', name: 'Kale', seed: 18, price: 64, yield: 1, days: 6, regrow: 0, fit: [0.6, 0.2, 0.8, 1], drain: 15, color: '#3f7f5f', leaf: '#2f7a55', note: 'Frost-hardy winter crop' },
];

const BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));
export function cropById(id) {
  return BY_ID.get(id);
}

/** Growth speed of `crop` in `season` as a fraction of a full day; 0 in winter means frost kills it. */
export function seasonFit(crop, season) {
  return crop.fit[season];
}

/** One word for how well a season suits a crop: best, fair, poor or frost. */
export function fitWord(crop, season) {
  const fit = crop.fit[season];
  if (fit === 0) return 'frost';
  if (fit >= 0.9) return 'best';
  if (fit >= 0.6) return 'fair';
  return 'poor';
}
