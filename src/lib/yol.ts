const TABAN = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Site GitHub Pages'te alt klasörde yayımlanır; her iç bağlantı buradan geçer. */
export const yol = (p = '') => `${TABAN}/${p.replace(/^\/+/, '')}`;
