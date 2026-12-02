export type Role = 'hero' | 'cover' | 'moment' | 'gallery' | 'candid'
export interface Img { id: string; role: Role; w: number; h: number; alt: string }
export const WIDTHS = [480, 900, 1400] as const
export const src = (id: string, w: number = 900) => `${import.meta.env.BASE_URL}images/${id}-${w}.webp`
export const srcSet = (id: string) => WIDTHS.map((w) => `${src(id, w)} ${w}w`).join(', ')
/** To add photos: drop <id>-480/900/1400.webp into public/images and add a line here. */
export const IMAGES: Img[] = [
  { id: 'rock-crouch-smile', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane crouching beside a mossy boulder in a blush satin dress" },
  { id: 'rock-lean-smile', role: 'cover', w: 2733, h: 4096, alt: "Clyne Jane smiling while leaning on a boulder in the forest" },
  { id: 'hand-in-hair', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane smiling with a hand in her hair beside a boulder" },
  { id: 'rock-lean-wide', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane resting her arms on a boulder, framed by soft green leaves" },
  { id: 'hand-in-hair-bokeh', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane with her hand in her hair through blurred foliage" },
  { id: 'tree-pole-pose', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane posing between a tree trunk and a slim sapling" },
  { id: 'tiara-giggle', role: 'moment', w: 2733, h: 4096, alt: "Clyne Jane laughing behind her hand wearing a tiara against sunlit leaves" },
  { id: 'tiara-tree-lean', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane in a tiara leaning on a tree with her hand raised to her hair" },
  { id: 'tiara-full-length', role: 'moment', w: 2733, h: 4096, alt: "Full-length portrait of Clyne Jane in a tiara and black heels leaning on a tree" },
  { id: 'tiara-hero', role: 'hero', w: 2733, h: 4096, alt: "Portrait of Clyne Jane in a sparkling tiara and blush satin dress" },
  { id: 'lav-stone-seat', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane seated on a stone wall in a lavender dress with a flower headband" },
  { id: 'lav-bush-lean', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane leaning into a leafy bush in a lavender dress with a pavilion behind her" },
  { id: 'lav-ixora-smile', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane smiling among green shrubs with an orange ixora flower in her hair" },
  { id: 'lav-grass-glance', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane seated on sunlit grass, glancing over her shoulder with a smile" },
  { id: 'lav-path-pose', role: 'gallery', w: 2733, h: 4096, alt: "Full-length portrait of Clyne Jane in a lavender dress and silver heels on a garden path" },
  { id: 'noir-hat-vines', role: 'gallery', w: 4096, h: 2733, alt: "Clyne Jane in a brown hat and black dress, framed by hanging vines" },
  { id: 'noir-park-stand', role: 'gallery', w: 2733, h: 4096, alt: "Clyne Jane in a black dress with sheer sleeves, standing in a park of fallen leaves" },
  { id: 'candid-tilt-smile', role: 'candid', w: 960, h: 1280, alt: "Clyne Jane in a close-up selfie, head tilted with a soft smile" },
  { id: 'candid-sweater', role: 'candid', w: 3088, h: 2316, alt: "Clyne Jane in a cream sweater, looking calmly off to the side" },
  { id: 'candid-flower', role: 'candid', w: 1086, h: 1448, alt: "Clyne Jane with a pink flower in her hair and a white off-shoulder top" },
  { id: 'candid-red', role: 'candid', w: 1448, h: 1086, alt: "Clyne Jane smiling in a red top with long wavy hair and gold earrings" },
  { id: 'candid-golden', role: 'candid', w: 3072, h: 4096, alt: "Clyne Jane resting her head, lit by warm golden light" },
]
export const byRole = (r: Role) => IMAGES.filter((i) => i.role === r)
