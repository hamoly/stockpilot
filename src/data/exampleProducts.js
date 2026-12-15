// Shown only when the supplier API can't be reached. Saved with the site, and made up.
const examples = [
  ['Dark roast coffee', 'dark-roast-coffee', 'Whole beans in a 340 g bag.', 8.5, 240, 12, 'Ships in 3-5 business days'],
  ['Olive oil', 'olive-oil', 'Cold pressed, in a 500 ml glass bottle.', 9, 96, 6, 'Ships in 1 week'],
  ['Earl Grey tea', 'earl-grey-tea', 'Loose leaf black tea with bergamot.', 4.2, 310, 10, 'Ships in 3-5 business days'],
  ['Maple syrup', 'maple-syrup', 'Amber syrup in a 250 ml bottle.', 11.2, 64, 12, 'Ships in 1-2 business days'],
  ['Sea salt flakes', 'sea-salt-flakes', 'Hand harvested, in a 125 g tin.', 3.1, 0, 24, 'Ships in 2 weeks'],
  ['Almond butter', 'almond-butter', 'Smooth, with no added sugar.', 7.9, 18, 12, 'Ships in 1 week'],
]

export const exampleProducts = examples.map(
  ([name, imageName, description, price, stock, minimumOrder, delivery], index) => ({
    id: -(index + 1),
    name,
    description,
    category: 'Pantry',
    brand: 'Example supplier',
    price,
    rating: 0,
    stock,
    minimumOrder,
    delivery,
    sku: '',
    thumbnail: `/images/products/${imageName}.svg`,
    image: `/images/products/${imageName}.svg`,
  }),
)
