const PICS = 'https://picsum.photos/seed'

/** Poster 2:3 de la película */
export const posterUrl = (slug: string): string => `${PICS}/${slug}/400/600`

/** Backdrop 16:9 (hero / reproductor mock) */
export const backdropUrl = (slug: string): string => `${PICS}/${slug}/1280/720`

/** Avatar de perfil */
export const avatarUrl = (seed: string): string => `${PICS}/${seed}/200/200`
