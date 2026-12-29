export const categories = [
  { name: "Notebooks", image: 1, color: "#eee7fe" },
  { name: "Pens & pencils", image: 2, color: "#ffe6d5" },
  { name: "Art & craft", image: 3, color: "#fff0b2" },
  { name: "School supplies", image: 4, color: "#d9f2eb" },
  { name: "Books", image: 5, color: "#e0ecff" },
  { name: "Office supplies", image: 6, color: "#ffe2e9" },
  { name: "Sports & games", image: 13, color: "#e8f6d3" },
  { name: "Party supplies", image: 14, color: "#f5e0ff" },
]
export type Product = {
  id: string, title: string, category: number, image: number, brand: string, details: string
}
const list: [string, string, number, number, string, string][] = [
  ["calco", "School notebook", 0, 7, "CALCO Papers", "A 29.5 × 21 cm notebook for classwork and homework. Tell us your preferred ruling and page count when you enquire."],
  ["pens", "Ballpoint pen", 1, 2, "Hauser", "An everyday pen for quick notes, classwork and office forms. Ask about blue, black or red ink and box quantities."],
  ["watercolour", "Watercolour set", 2, 3, "Art supplies", "A compact paint palette for school projects and sketchbook studies. Ask us about the shades and sets on the shelf."],
  ["backpack", "School backpack", 3, 4, "Aristocrat", "A school or tuition bag for carrying books and daily essentials. Ask for available colours and sizes."],
  ["spiral", "Spiral notebook", 0, 1, "Paper goods", "A spiral-bound notebook for lecture notes, lists and planning. Choose your preferred size and ruling with the shop."],
  ["pencils", "Writing pencil", 1, 8, "DOMS", "A wooden pencil for everyday writing and sketching. Ask for your preferred grade or a full box for the class."],
  ["paint", "Acrylic craft paints", 2, 9, "Fevicryl", "Colour for craft projects and handmade decorations. Share the shades and quantities you need."],
  ["geometry", "Geomity geometry box", 3, 10, "DOMS", "A geometry kit for maths and technical drawing lessons. The shop can confirm the current set contents."],
  ["highlighter", "Highlighter", 1, 11, "Writing supplies", "Mark passages, revision notes and documents. Ask about current colours and multipacks."],
  ["register", "Staff attendance register", 5, 12, "Deepak", "Record daily attendance for your school or office. Share the staff count for help choosing a format."],
  ["books", "NCERT textbooks", 4, 5, "NCERT", "Send your class, subject, language and school book list to check the correct editions."],
  ["organiser", "Desktop stationery", 5, 6, "Office supplies", "Build a practical desk kit from a range of writing and office supplies. Ask the store about individual pieces."],
  ["badminton", "Badminton racket", 6, 13, "Sports", "For school sports and outdoor games. Tell us how many rackets and shuttlecocks you need."],
  ["balloons", "Birthday balloons", 7, 14, "Party supplies", "Build a colour theme for birthday parties and school events. Ask about assorted packs."],
  ["glue", "White craft glue", 2, 15, "Fevicol", "An adhesive for paper and craft projects. Let us know your preferred bottle size or class quantity."],
  ["bottle", "Water bottle", 3, 16, "School essentials", "For school, sports and tuition. Ask about available capacities, materials and colours."],
  ["lunch", "Lunch box", 3, 17, "School essentials", "A tiffin box for school lunches. Ask the team about available sizes and compartments."],
  ["pouch", "Pencil pouch", 3, 18, "School essentials", "Keep pens, pencils and small supplies together. Ask the shop about the current designs."],
  ["football", "Football", 6, 19, "Sports", "For the playground or sports practice. Send the age group or required ball size with your enquiry."],
  ["decor", "Party decorations", 7, 20, "Party supplies", "Colourful decorations for birthdays, classrooms and celebrations. Share your theme and event date."],
  ["drawing", "Spiral drawing book", 0, 21, "DOMS", "For drawing and art classes. Tell the store your preferred size and number of sheets."],
  ["cbse", "CBSE question bank", 4, 22, "Mastermind", "Practice questions for maths, science, social science and English. Specify class and subject when ordering."],
  ["folders", "Document folders", 5, 23, "Office supplies", "Keep school papers, forms and office documents in order. Ask about file sizes and bulk packs."],
  ["exemplar", "Exemplar practice book", 4, 24, "NCERT", "Extra practice for school and exam preparation. Share your class, language and subject for the right edition."],
]
export const products: Product[] = list.map(([id,title,category,image,brand,details])=>({id,title,category,image,brand,details}))
export const item = (id:string) => products.find(p=>p.id===id)
export const picture = (n:number) => "/images/" + n + ".webp"
export const whatsapp = (message:string) => "https://wa.me/919536865844?text=" + encodeURIComponent(message)
export const maps = "https://www.google.com/maps/search/?api=1&query=29.2257994%2C79.4974459"
export const money = (amount:number) => new Intl.NumberFormat('en-IN',{style:"currency",currency:"INR",minimumFractionDigits:0}).format(amount / 100)
export type Cart = Record<string, number>
export type Settings = { prices: Record<string, number>, gateway: "live" | "test" | "off" }
export const reviews = [
  ["Saurabh Bohra", "Nice service given by Manoj da, the owner of the shop. Excellent books stocks available here."],
  ["Bhupesh Bhatt", "all type of stationery products available in genuine price."],
  ["Manish Kumar", "Nice behaviour of staff and owner."],
  ["Pankaj Dhami", "Excellent Shop wholesale & Retail !"],
  ["Jay Arya", "Amazing shop. All stationary available in best price"],
]
export const questions = [
  ["Can I send you a school book list?", "Yes. Send a photo of your list over WhatsApp with the class, school and language. We’ll check the NCERT books, question banks and supplies you need."],
  ["How do I get wholesale rates?", "Add items to your cart and share the quantities, or send a list through Bulk orders. We supply schools, coaching centres, offices and retailers. Ask us for a GST invoice when ordering."],
  ["How do I confirm a price and place an order?", "For items without a listed price, send your cart on WhatsApp. We’ll confirm the current rates, pack sizes, colours and availability before you decide. You can pay by cash or UPI at the shop."],
  ["Can I collect my order or arrange delivery?", "Collect from Ginwal Complex at Unchapul Chauraha once the team confirms your order is ready. For delivery, share your area and quantity so the shop can check timing and charges."],
  ["When is the shop open?", "Visit Sunday to Friday, 9 am to 8 pm. We’re closed on Saturdays. Call before travelling on a public holiday."],
]

