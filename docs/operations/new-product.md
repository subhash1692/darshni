# Adding a new design (product)

How DARSHNI adds stock bought at the wholesale market to the online store. Shopify is the system of record; the owner sends the details, and Claude (or a staff member with Products and Inventory access) creates the product.

## 1. Buying

- Designs are bought in size bundles (usually S, M, L, XL; 4–5 pieces).
- Always ask for a **GST bill**: the 5% GST paid on purchases can be claimed back (input tax credit). Hand the bills to the CA.
- Log every purchase (date, shop, design, sizes, pieces, price, bill number).

## 2. What the owner sends per design

```
Design name:      e.g. "Rose Pink Chanderi Kurta Set"
Pieces in set:    e.g. Kurta + Pant + Dupatta
Fabric:           e.g. Cotton / Chanderi / Rayon / Georgette   (decides the HSN code)
Work/details:     e.g. Gota work on neckline, printed dupatta
Colour:           e.g. Rose pink
Sizes & pieces:   S-1, M-1, L-1, XL-1
Selling price:    ₹____   (GST included)
Purchase price:   ₹____   (per piece, from the bill; private)
Care:             e.g. Dry clean / Hand wash
```

Photos: 4–5 per design — front, back, close-up of work or fabric, dupatta, one on a model or hanger if possible. Same plain background (white or cream wall), daylight, portrait orientation (the site shows 4:5).

## 3. Creating the product

1. Product with **Size** variants; SKU per variant `DS-<3-digit design no.>-<size>` (e.g. `DS-001-M`). Write the SKU on a tag on the polybag.
2. Price (GST included), **Cost per item** = purchase price, stock at **Darshni Warehouse**.
3. Tax: charge tax on; **HSN by fabric** for ready-made suit sets (chapter 62): cotton `620422`, synthetic `620423`, other fabrics `620429`. Country of origin: India. GST 5% (owner's decision; the CA confirms rates).
4. Short, accurate description and image alt text. No invented claims (no fake reviews, ratings, stock or delivery promises).
5. Upload photos; publish to the Headless (website) channel.

## 4. Checks before telling the owner it is live

- Available **for India**: Storefront API with `@inContext(country: IN)` returns `availableForSale: true` for the sizes in stock. (A location change once made every size unavailable in India.)
- The product page loads on darshnistore.com with photos, sizes and price.
- The order flows into Shiprocket, and WebPlanex shows the right HSN (check on the first order of a new fabric).

## 5. Restocking and selling out

- Sold-out sizes show as sold out automatically; nothing to do.
- Restock: send "DS-001: +1 M, +2 L"; stock is added at Darshni Warehouse.
