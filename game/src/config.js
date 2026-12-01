// Harvest Haven — config: crops, season, economy. All original art, names and
// numbers are this game's own.
export const COLS = 6;
export const ROWS = 4;
export const SEASON_NAME = 'Spring';
export const SEASON_DAYS = 30;
export const START_COINS = 60;
export const GOAL_COINS = 500;

// Crops pay off on different schedules: fast cheap radish vs slow rich pumpkin.
// days = watered days needed to reach harvest. sell = coins per unit.
export const CROPS = {
  radish:  { key: 'radish',  name: 'Radish',  emoji: '🌱', days: 1, seedCost: 5,  sell: 12, color: '#e05252', leaf: '#3f9e4d', blurb: 'Fast & cheap' },
  carrot:  { key: 'carrot',  name: 'Carrot',  emoji: '🥕', days: 2, seedCost: 8,  sell: 22, color: '#ed8b33', leaf: '#4caf50', blurb: 'Steady earner' },
  tomato:  { key: 'tomato',  name: 'Tomato',  emoji: '🍅', days: 3, seedCost: 12, sell: 38, color: '#e23b3b', leaf: '#2e7d32', blurb: 'Sun lover' },
  pumpkin: { key: 'pumpkin', name: 'Pumpkin', emoji: '🎃', days: 4, seedCost: 20, sell: 65, color: '#f08c1e', leaf: '#388e3c', blurb: 'Slow & rich' },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

// Growth stages shown on screen: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready!'];

// Fixed 30-day weather table so every run (and every screenshot) is identical.
export const WEATHER = [
  'sun', 'sun', 'rain', 'sun', 'cloud', 'sun', 'sun', 'rain', 'sun', 'sun',
  'cloud', 'sun', 'sun', 'rain', 'sun', 'cloud', 'sun', 'sun', 'sun', 'rain',
  'sun', 'cloud', 'sun', 'sun', 'rain', 'sun', 'sun', 'cloud', 'sun', 'sun',
];
export const WEATHER_LABEL = { sun: '☀️ Sunny', rain: '🌧️ Rainy', cloud: '☁️ Cloudy' };

// Each day one crop is the Season Special: +50% sell price. A real choice:
// plant the special now, or the slow crop that pays more later?
export const SPECIAL_ROTATION = ['radish', 'tomato', 'carrot', 'pumpkin'];
export function specialForDay(day) {
  return SPECIAL_ROTATION[(day - 1) % SPECIAL_ROTATION.length];
}
export function sellPrice(cropKey, day) {
  const base = CROPS[cropKey].sell;
  return specialForDay(day) === cropKey ? Math.round(base * 1.5) : base;
}
