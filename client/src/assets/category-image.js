const categoryImages = import.meta.glob('./categories_images/*.png', { eager: true, import: 'default', query: '?url' })
export const categoryImage = (name) => categoryImages[`./categories_images/${name}.png`]
