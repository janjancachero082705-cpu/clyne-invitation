export const EVENT = {
  celebrant: 'Clynjane Faith Puasan',
  title: '18th Birthday Debut',
  isoStart: '2027-01-01T17:00:00+08:00', // 5:00 PM Asia/Manila (UTC+8, no DST)
  dateLabel: 'January 01, 2027',
  timeLabel: '5:00 PM',
  timezone: 'Asia/Manila',
  address: 'Nangcaon, Opol, Misamis Oriental, Philippines',
  /** Paste the pin's coordinates here, e.g. { lat: 8.5123, lng: 124.5678 } (see README: 'Unlabeled venue'). Enables the map and exact directions. */
  coords: null as null | { lat: number; lng: number },
  /** Optional hint for guests since the place isn't labeled on Google Maps, e.g. 'Beside the blue gate, across the chapel'. */
  landmark: '',
  musicSrc: `${import.meta.env.BASE_URL}music/theme.mp3`, // replace with your own licensed / royalty-free file
}
export const mapsSearch = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(EVENT.address)}`
export const mapsDirections = (origin?: { lat: number; lng: number }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(EVENT.coords ? `${EVENT.coords.lat},${EVENT.coords.lng}` : EVENT.address)}` +
  (origin ? `&origin=${origin.lat},${origin.lng}` : '')
