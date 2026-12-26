// The clothes and Me answers that are already there the first time the app opens. This file is public.
// Each batch goes in once per phone. To add more later, add a new batch with its own id and leave the old ones alone.
// The answers are the ones readClothes in rules.js understands.
export const BATCHES = [{ id: '2026-12-23', clothes: [
  {"name":"White dolman tee","type":"T-shirt","hex":"#FBFBF9","len":"Waist","fit":"Loose","for":["Everyday","Active"]},
  {"name":"Black dolman tee","type":"T-shirt","hex":"#2B2B2E","len":"Waist","fit":"Loose","for":["Everyday","Active"]},
  {"name":"Grey dolman tee","type":"T-shirt","hex":"#B3B5B9","len":"Waist","fit":"Loose","for":["Everyday","Active"]},
  {"name":"White crop tee","type":"T-shirt","hex":"#FBFBF9","len":"Waist","fit":"Loose"},
  {"name":"Black crop tee","type":"T-shirt","hex":"#2B2B2E","len":"Waist","fit":"Loose"},
  {"name":"Levi’s trucker","type":"Denim jacket","hex":"#8CA9C9","fit":"Loose"},
  {"name":"Tan Levi’s jacket","type":"Denim jacket","hex":"#B98A4E","len":"Hip"},
  {"name":"Black barrel pants","type":"Trousers","hex":"#2B2B2E","fit":"Barrel","waist":"Mid","for":["Everyday","Active"]},
  {"name":"Olive barrel pants","type":"Trousers","hex":"#6B7A3E","fit":"Barrel","waist":"Mid","for":["Everyday","Active"]},
  {"name":"Light blue jeans","type":"Jeans","hex":"#9DBBDD","fit":"Barrel"},
  {"name":"White jeans","type":"Jeans","hex":"#FBFBF9","fit":"Barrel"},
  {"name":"Dark blue jeans","type":"Jeans","hex":"#2B3F68","fit":"Barrel"},
  {"name":"Black utility pants","type":"Trousers","hex":"#2B2B2E","waist":"Mid"},
  {"name":"Natural utility pants","type":"Trousers","hex":"#E9DDC4","waist":"Mid"},
  {"name":"Brown utility pants","type":"Trousers","hex":"#4E3426","waist":"Mid"},
  {"name":"Green utility pants","type":"Trousers","hex":"#2F4A38","waist":"Mid"},
  {"name":"Suede Birkenstocks","type":"Flats","hex":"#91847A"},
  {"name":"On trainers","type":"Trainers","hex":"#FBFBF9","for":["Everyday","Active"]},
  {"name":"Black Keens","type":"Sandals","hex":"#2B2B2E","for":["Active"]}
] }, { id: '2026-12-26', clothes: [
  {"name":"Grey cocoon pants","type":"Trousers","hex":"#55565B","fit":"Barrel"},
  {"name":"White Oxford shirt","type":"Shirt","hex":"#FBFBF9","fit":"Loose"},
  {"name":"Pink Oxford shirt","type":"Shirt","hex":"#EFA3BC","fit":"Loose"},
  {"name":"Blue Oxford shirt","type":"Shirt","hex":"#A9C4E6","fit":"Loose"},
  {"name":"Striped Oxford shirt","type":"Shirt","hex":"#FBFBF9","fit":"Loose","pattern":"Stripes","thin":true}
] }];

// Details that came later for something in an old batch. Each goes in once per phone, onto the piece with that id or name.
export const FIXES = [{ id: 'fix-1', piece: '2026-12-23-7', name: 'Tan Levi’s jacket', set: { collar: '#4A2E1E' } }];

// Answers for the Me page, used only where nothing has been answered yet. Skin 1 is medium to tan, metal 1 is silver.
export const ME = { shape: 'inverted', bust: true, petite: true, skin: 1, metal: 1 };
