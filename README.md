# Tyre Inventory Management System — VS Code Version

This is a local development prototype for the tyre-company inventory requirements discussed in the project.

## Included modules
- Login / role-ready user module
- Dashboard
- Live inventory
- Tyre master
- Multiple warehouses / godowns
- Rack / row / bay / bin locations
- Suppliers
- Customers
- Purchases → automatic Stock IN
- Warehouse transfer → source OUT + destination IN
- Sales → automatic Stock OUT
- A / B / C rates
- Vehicle master
- Tyre fitment and alternative sizes + reason/notes
- Receipts
- Supplier payments
- Transactions / reports
- Reorder alerts
- Local persistence with browser localStorage

## Run in VS Code
### Easiest
Install the VS Code extension "Live Server", then right-click `index.html` → "Open with Live Server".

### Or
Open `index.html` directly in a browser.

Demo login:
- Username: `admin`
- Password: `admin123`

## Important
This version is a local prototype: data is stored in the browser's localStorage. The login is not production security. Before company deployment, the app should be connected to a real database/API and proper authentication.

## Next production phase
Recommended backend:
- Node.js / Express API
- PostgreSQL or MySQL database
- Real authentication and role permissions
- Audit trail
- Server-side stock locking/validation
- Import/export
- Barcode/QR support
- PDF/Excel reports
- Google Sheets/Apps Script connector if the company requires Sheets as the database

## Bulk entry (inside app.js / styles.css)
- Tyre Master → "Bulk Add Tyres"
- Purchases → "+ New Purchase" (multi-row, Stock IN)
- Warehouse Transfer → "+ New Transfer" (multi-row, stock validated)
- Excel / Google Sheet se "Paste from Excel" ke zariye 100+ rows ek saath.
- Rows backend ko ek-ek karke save hoti hain (progress bar ke saath).

## Warehouse Transfer
Tyre Master jaisi hi priority + dropdowns: Item, Type, Category, Make/Brand/Country, Condition, Repairing, Grade, Stock, Location (godown), Block No., Pic. Upar Filter dropdowns se Item list narrow hoti hai.

## Tyre Master field order
1. Item (Tyre Size)  2. Type  3. Category  4. Make / Brand / Country  5. Condition  6. Repairing  7. Grade  8. Stock  9. Location (Godown)  10. Block No.  11. Pic (image link)

- Stock / Location / Block: naya tyre add karte waqt Opening Qty + Godown + Block bharne par "Opening Stock" purchase ban jata hai. Table mein ye Live Inventory se dikhte hain.
- Pic: image ka https link. Google Sheet ke Tyres tab mein "Pic" column zaroori hai.
