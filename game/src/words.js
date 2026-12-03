// words.js — the lexicon of EMBERFORGE: 64 real English compound words,
// each hand-curated as two parts plus the meaning that links them.
// A fusion only counts when the two cards make one of these exact words.
export const COMPOUNDS = [
  { a: 'SUN', b: 'FLOWER', word: 'SUNFLOWER', meaning: 'a tall flower that follows the sun' },
  { a: 'FIRE', b: 'FLY', word: 'FIREFLY', meaning: 'a beetle that glows at night' },
  { a: 'BUTTER', b: 'FLY', word: 'BUTTERFLY', meaning: 'a bright insect with wide wings' },
  { a: 'FIRE', b: 'WORK', word: 'FIREWORK', meaning: 'a spark-burst that lights the sky' },
  { a: 'RAIN', b: 'BOW', word: 'RAINBOW', meaning: 'colour arched across the rain' },
  { a: 'SNOW', b: 'MAN', word: 'SNOWMAN', meaning: 'a man built from packed snow' },
  { a: 'STAR', b: 'FISH', word: 'STARFISH', meaning: 'a five-armed creature of the sea' },
  { a: 'MOON', b: 'LIGHT', word: 'MOONLIGHT', meaning: 'the pale light of the moon' },
  { a: 'SUN', b: 'LIGHT', word: 'SUNLIGHT', meaning: 'the light the sun gives' },
  { a: 'DAY', b: 'LIGHT', word: 'DAYLIGHT', meaning: 'the light of day' },
  { a: 'STAR', b: 'LIGHT', word: 'STARLIGHT', meaning: 'the faint light of far stars' },
  { a: 'BOOK', b: 'MARK', word: 'BOOKMARK', meaning: 'a marker that keeps your page' },
  { a: 'KEY', b: 'BOARD', word: 'KEYBOARD', meaning: 'the board of keys you type on' },
  { a: 'SUN', b: 'SET', word: 'SUNSET', meaning: 'the sun going down' },
  { a: 'SUN', b: 'RISE', word: 'SUNRISE', meaning: 'the sun coming up' },
  { a: 'RAIN', b: 'DROP', word: 'RAINDROP', meaning: 'a single drop of rain' },
  { a: 'RAIN', b: 'COAT', word: 'RAINCOAT', meaning: 'a coat that keeps rain off' },
  { a: 'SNOW', b: 'FLAKE', word: 'SNOWFLAKE', meaning: 'one crystal of snow' },
  { a: 'SNOW', b: 'BALL', word: 'SNOWBALL', meaning: 'snow packed into a ball' },
  { a: 'WATER', b: 'FALL', word: 'WATERFALL', meaning: 'water falling off a cliff' },
  { a: 'WATER', b: 'MELON', word: 'WATERMELON', meaning: 'a big green melon full of water' },
  { a: 'STRAW', b: 'BERRY', word: 'STRAWBERRY', meaning: 'a red berry on a low plant' },
  { a: 'BLUE', b: 'BERRY', word: 'BLUEBERRY', meaning: 'a small round blue berry' },
  { a: 'BLACK', b: 'BERRY', word: 'BLACKBERRY', meaning: 'a dark berry on a thorny bush' },
  { a: 'SUN', b: 'SHINE', word: 'SUNSHINE', meaning: 'bright light from the sun' },
  { a: 'MOON', b: 'BEAM', word: 'MOONBEAM', meaning: 'a beam of moonlight' },
  { a: 'STAR', b: 'DUST', word: 'STARDUST', meaning: 'dust from the stars' },
  { a: 'GOLD', b: 'FISH', word: 'GOLDFISH', meaning: 'a small golden fish in a bowl' },
  { a: 'JELLY', b: 'FISH', word: 'JELLYFISH', meaning: 'a soft stinging creature of the sea' },
  { a: 'SEA', b: 'HORSE', word: 'SEAHORSE', meaning: 'a tiny horse-shaped fish' },
  { a: 'LADY', b: 'BUG', word: 'LADYBUG', meaning: 'a spotted red beetle' },
  { a: 'HONEY', b: 'BEE', word: 'HONEYBEE', meaning: 'a bee that makes honey' },
  { a: 'DRAGON', b: 'FLY', word: 'DRAGONFLY', meaning: 'a long-winged hunter of ponds' },
  { a: 'GRASS', b: 'HOPPER', word: 'GRASSHOPPER', meaning: 'an insect that hops in grass' },
  { a: 'EARTH', b: 'QUAKE', word: 'EARTHQUAKE', meaning: 'the ground shaking' },
  { a: 'THUNDER', b: 'STORM', word: 'THUNDERSTORM', meaning: 'a storm of thunder and rain' },
  { a: 'CUP', b: 'CAKE', word: 'CUPCAKE', meaning: 'a small cake in a cup' },
  { a: 'PAN', b: 'CAKE', word: 'PANCAKE', meaning: 'a flat cake from the pan' },
  { a: 'BASKET', b: 'BALL', word: 'BASKETBALL', meaning: 'a ball you shoot in a basket' },
  { a: 'FOOT', b: 'BALL', word: 'FOOTBALL', meaning: 'a ball kicked by foot' },
  { a: 'BASE', b: 'BALL', word: 'BASEBALL', meaning: 'a ball hit with a bat' },
  { a: 'HAND', b: 'SHAKE', word: 'HANDSHAKE', meaning: 'hands clasped in greeting' },
  { a: 'FINGER', b: 'PRINT', word: 'FINGERPRINT', meaning: 'the mark your finger leaves' },
  { a: 'TOOTH', b: 'BRUSH', word: 'TOOTHBRUSH', meaning: 'a brush for your teeth' },
  { a: 'TOOTH', b: 'PASTE', word: 'TOOTHPASTE', meaning: 'paste that cleans your teeth' },
  { a: 'SUN', b: 'GLASSES', word: 'SUNGLASSES', meaning: 'dark glasses against the sun' },
  { a: 'EYE', b: 'GLASSES', word: 'EYEGLASSES', meaning: 'glasses that help eyes see' },
  { a: 'RAIN', b: 'STORM', word: 'RAINSTORM', meaning: 'a hard storm of rain' },
  { a: 'WIND', b: 'MILL', word: 'WINDMILL', meaning: 'a mill turned by wind' },
  { a: 'LIGHT', b: 'HOUSE', word: 'LIGHTHOUSE', meaning: 'a tower that guides ships' },
  { a: 'TREE', b: 'HOUSE', word: 'TREEHOUSE', meaning: 'a house built in a tree' },
  { a: 'PLAY', b: 'GROUND', word: 'PLAYGROUND', meaning: 'a ground for children to play' },
  { a: 'BACK', b: 'PACK', word: 'BACKPACK', meaning: 'a pack you carry on your back' },
  { a: 'BACK', b: 'YARD', word: 'BACKYARD', meaning: 'the yard behind a house' },
  { a: 'RAIN', b: 'FOREST', word: 'RAINFOREST', meaning: 'a forest of constant rain' },
  { a: 'FIRE', b: 'PLACE', word: 'FIREPLACE', meaning: 'the place where fire burns indoors' },
  { a: 'FIRE', b: 'MAN', word: 'FIREMAN', meaning: 'one who fights fires' },
  { a: 'FIRE', b: 'TRUCK', word: 'FIRETRUCK', meaning: 'a truck that carries fire crews' },
  { a: 'SPACE', b: 'SHIP', word: 'SPACESHIP', meaning: 'a ship that sails space' },
  { a: 'AIR', b: 'PLANE', word: 'AIRPLANE', meaning: 'a plane that flies through air' },
  { a: 'AIR', b: 'PORT', word: 'AIRPORT', meaning: 'a port for planes' },
  { a: 'SEA', b: 'FOOD', word: 'SEAFOOD', meaning: 'food from the sea' },
  { a: 'SAND', b: 'CASTLE', word: 'SANDCASTLE', meaning: 'a castle built of sand' },
  { a: 'BIRTH', b: 'DAY', word: 'BIRTHDAY', meaning: 'the day you were born' },
];

/** Every single part-word that can appear on a card, in first-seen order. */
export const PARTS = [...new Set(COMPOUNDS.flatMap((c) => [c.a, c.b]))];

/** The compound made by fusing x and y (either order), or null. */
export function findCompound(x, y) {
  return COMPOUNDS.find((c) => (c.a === x && c.b === y) || (c.a === y && c.b === x)) || null;
}

/** All compounds one part-word can fuse into. */
export function partnersOf(part) {
  return COMPOUNDS.filter((c) => c.a === part || c.b === part);
}
