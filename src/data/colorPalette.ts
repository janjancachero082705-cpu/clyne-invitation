export interface Shade { name: string; hex: string }
export const PALETTE: { group: string; shades: Shade[] }[] = [
  { group: 'Pink', shades: [{name:'Baby Pink',hex:'#F4C2D0'},{name:'Pastel Pink',hex:'#FFD1DC'},{name:'Blush Pink',hex:'#F6B8C4'},{name:'Rose Pink',hex:'#F08CA4'},{name:'Hot Pink',hex:'#E8447F'},{name:'Dusty Pink',hex:'#D9A3AB'},{name:'Berry Pink',hex:'#B83A6B'}] },
  { group: 'Peach', shades: [{name:'Light Peach',hex:'#FFE5D4'},{name:'Peach Cream',hex:'#FBD9C0'},{name:'Soft Peach',hex:'#FFCBA8'},{name:'Apricot',hex:'#FBBE92'},{name:'Coral Peach',hex:'#F79A7D'},{name:'Salmon Peach',hex:'#F4887A'},{name:'Mango Peach',hex:'#F5A25D'}] },
  { group: 'Red & Maroon', shades: [{name:'Cherry Red',hex:'#C8102E'},{name:'True Red',hex:'#D81E1E'},{name:'Ruby Red',hex:'#9B111E'},{name:'Wine Red',hex:'#722F37'},{name:'Maroon',hex:'#6B1020'},{name:'Burgundy',hex:'#800020'},{name:'Rose Red',hex:'#C21E56'},{name:'Crimson',hex:'#B0102C'},{name:'Scarlet',hex:'#FF2400'},{name:'Dark Red',hex:'#5C0A14'},{name:'Deep Maroon',hex:'#3E0A14'}] },
]
/** Who wears what. `groups` match the group names in PALETTE above. */
export const DRESS = [
  { id: 'ladies', title: 'For the Ladies', note: 'Soft pinks and peaches, like a garden at golden hour.', groups: ['Pink', 'Peach'] },
  { id: 'gentlemen', title: 'For the Gentlemen', note: 'Deep reds and maroons, rich as wine.', groups: ['Red & Maroon'] },
]
export const DRESS_TIP = 'Please keep white for the celebrant. Any shade from your palette is welcome.'
