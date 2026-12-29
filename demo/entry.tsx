import {createRoot} from 'react-dom/client'
import Shop from '../app/shop'
import {baseConfig,publicStore} from '../app/model'

const data=baseConfig()
data.sections.online=false
data.sections.visit=false
data.copy.intro='Explore notebooks, pens, art materials and office supplies in a stationery shop designed for Haldwani.'
data.copy.shopLabel='Browse items'
data.copy.bulkLabel='Bulk list'
data.copy.bulkText='Try putting together a class or office list. The preview combines items and quantities from your cart without sending a message.'
data.copy.photoNote='Illustrative product images for the interactive catalogue.'
data.questions=[
  ['Can I place an order here?','This is a project demo. You can try the catalogue, wishlist and cart without submitting an order or payment.'],
  ['How do I try a bulk list?','Add a few items to the cart. Change their quantities, then select Preview bulk list.'],
  ['Where do my selections go?','Selections stay on this page. Refreshing the demo clears your wishlist and cart.'],
  ['How is the full site managed?','The owner dashboard on the server handles products, galleries, prices and scheduled promotions. It is separate from this static example.']
]
createRoot(document.getElementById('root')!).render(<Shop data={publicStore(data,'off')}/>)

