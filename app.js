const API_URL = window.SHEET_URL; /* URL sheet-config.js mein dalein */
let askedKey = false;
const KEY = "tyre_inventory_v1";

/* Extra master options (added on top of existing ones) */
const MASTER = {
  brands: ["Thailand / Imp", "Gulf", "China", "Japani", "CEAT", "Apollo", "Sumoto", "Kumoto", "V-Rubber / TH", "Firestone", "OTHER"],
  repairing: ["Nakshi Katta", "Converted / C+", "Khol Repair", "Cut Repair", "OK", "OTHER"],
  tyreTypes: ["Nylon", "Radial"],
  grades: ["A+", "B", "Bundel", "Scrap", "1", "2", "3", "ND", "New", "OTHER"],
  categories: ["Car Tyre", "Tractor Tyre", "LCV", "Truck Tyre", "3 Wheeler", "2 Wheeler", "OTHER"],
  godowns: ["GODOWN1", "GODOWN2", "GODOWN3", "GODOWN4", "Hiway Godown", "Kheth Godown", "PAPPU FACTORY", "MUKESH FACTORY", "MITTAL TOL KANTA SHOP", "Godown No. 2 Teenshed"],
  blocks: [1, 2, 3, 4, 5, 6, 7, 8]
};

const DEMO = {
  users: [
    {
      id: "U001",
      name: "Administrator",
      username: "admin",
      role: "Admin",
      status: "Active"
    }
  ],

  warehouses: [
    {
      id: "WH01",
      name: "Main Godown",
      city: "Head Office",
      manager: "Admin"
    },
    {
      id: "WH02",
      name: "City Godown",
      city: "City Branch",
      manager: ""
    }
  ],

  suppliers: [
    {
      id: "SUP001",
      name: "BT Tyre Company",
      phone: "",
      email: "",
      address: ""
    }
  ],

  customers: [
    {
      id: "CUS001",
      name: "Demo Customer",
      phone: "",
      email: "",
      address: ""
    }
  ],

  tyres: [
    {
      id: "TYR001",
      brand: "BT",
      pattern: "Highway",
      size: "205/55 R16",
      rim: "16",
      load: "91",
      speed: "V",
      type: "Tubeless",
      condition: "New",
      dot: "",
      serial: "BT001",
      purchaseRate: 5000,
      aRate: 6500,
      bRate: 6300,
      cRate: 6000,
      reorder: 10
    },
    {
      id: "TYR002",
      brand: "BT",
      pattern: "Truck Plus",
      size: "295/80 R22.5",
      rim: "22.5",
      load: "152",
      speed: "M",
      type: "Tubeless",
      condition: "New",
      dot: "",
      serial: "BT002",
      purchaseRate: 18000,
      aRate: 23000,
      bRate: 22000,
      cRate: 21000,
      reorder: 5
    }
  ],

  locations: [
    {
      id: "LOC001",
      warehouseId: "WH01",
      rack: "R01",
      row: "A",
      bay: "01",
      bin: "B01"
    },
    {
      id: "LOC002",
      warehouseId: "WH02",
      rack: "R01",
      row: "A",
      bay: "01",
      bin: "B01"
    }
  ],

  inventory: [
    {
      id: "STK001",
      tyreId: "TYR001",
      warehouseId: "WH01",
      locationId: "LOC001",
      qty: 100
    },
    {
      id: "STK002",
      tyreId: "TYR002",
      warehouseId: "WH01",
      locationId: "LOC001",
      qty: 30
    }
  ],

  purchases: [],
  transfers: [],
  sales: [],
  rates: [],

  vehicles: [
    {
      id: "VEH001",
      make: "Example",
      model: "Example Vehicle",
      year: "2025",
      segment: "Passenger",
      frontSize: "205/55 R16",
      rearSize: "205/55 R16"
    }
  ],

  fitments: [
    {
      id: "FIT001",
      vehicleId: "VEH001",
      tyreSize: "205/55 R16",
      alternative: "215/55 R16",
      reason:
        "Wider footprint option; verify manufacturer clearance and load/speed requirements."
    }
  ],

  receipts: [],
  payments: [],
  transactions: []
};

/* =========================================================
   SAFE DATA
========================================================= */

function loadDB() {
  try {
    const raw = localStorage.getItem(KEY);

    if (!raw) {
      return structuredClone(DEMO);
    }

    return JSON.parse(raw);
  } catch (error) {
    console.warn(
      "Storage read failed:",
      error
    );

    return structuredClone(DEMO);
  }
}

function saveDB() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(db)
    );
  } catch (error) {
    console.warn(
      "Storage save failed:",
      error
    );
  }
}

let db = loadDB();
let currentPage = "dashboard";


/* =========================================================
   BACKEND API / GOOGLE SHEET SYNC
========================================================= */

async function apiGet(
  action,
  params = {}
) {
  const url = new URL(
    API_URL
  );

  url.searchParams.set(
    "action",
    action
  );

  Object.entries(params).forEach(
    function ([key, value]) {
      if (
        value !== undefined &&
        value !== null
      ) {
        url.searchParams.set(
          key,
          value
        );
      }
    }
  );

  let teamKey = localStorage.getItem("teamKey");
  if (!teamKey && !askedKey) {
    askedKey = true;
    teamKey = (prompt("Team key dalein") || "").trim();
    if (teamKey) localStorage.setItem("teamKey", teamKey);
  }
  url.searchParams.set("key", teamKey || "");

  const response =
    await fetch(
      url.toString(),
      {
        method: "GET",
        cache: "no-store"
      }
    );

  if (!response.ok) {
    throw new Error(
      "Backend request failed: " +
        response.status
    );
  }

  const result =
    await response.json();

  if (!result.ok) {
    if (result.error === "KEY") {
      localStorage.removeItem("teamKey");
      askedKey = false;
    }
    throw new Error(
      result.error ||
        "Backend error."
    );
  }

  return result;
}


function mapTyreFromApi(row) {
  return {
    id:
      row["Tyre ID"] || "",

    brand:
      row.Brand || "",

    pattern:
      row.Pattern || "",

    size:
      row.Size || "",

    rim:
      row["Rim Size"] ?? "",

    load:
      row["Load Index"] ?? "",

    speed:
      row["Speed Rating"] || "",

    position:
      row.Position || "",

    type:
      row["Tube Type"] || "",

    tyreType:
      row["Tyre Type"] ||
      "Tyre",

    condition:
      row.Condition ||
      "New",

    dot:
      row.DOT || "",

    serial:
      row["Serial No"] ||
      "",

    purchaseRate:
      Number(
        row["Purchase Rate"] ||
          0
      ),

    aRate:
      Number(
        row["A Rate"] ||
          0
      ),

    bRate:
      Number(
        row["B Rate"] ||
          0
      ),

    cRate:
      Number(
        row["C Rate"] ||
          0
      ),

    reorder:
      Number(
        row["Reorder Level"] ||
          0
      ),

    repairing:
      row.Repairing || "",

    grade:
      row.Grade || "",

    category:
      row.Category || "",

    pic:
      row.Pic || "",

    status:
      row.Status ||
      "Active"
  };
}


function mapWarehouseFromApi(
  row
) {
  return {
    id:
      row["Warehouse ID"] ||
      "",

    name:
      row["Warehouse Name"] ||
      "",

    city:
      row["Address"] ||
      row.City ||
      "",

    manager:
      row.Manager ||
      "",

    code:
      row.Code ||
      "",

    contact:
      row.Contact ||
      "",

    status:
      row.Status ||
      "Active"
  };
}


function mapLocationFromApi(
  row
) {
  return {
    id:
      row["Location ID"] ||
      "",

    warehouseId:
      row["Warehouse ID"] ||
      "",

    rack:
      row.Rack ||
      "",

    row:
      row.Row ||
      "",

    bay:
      row.Bay ||
      "",

    bin:
      row.Bin ||
      "",

    name:
      row["Location Name"] ||
      "",

    status:
      row.Status ||
      "Active"
  };
}


function mapPartyFromApi(
  row,
  type
) {
  return {
    id:
      type === "supplier"
        ? row["Supplier ID"] ||
          ""
        : row["Customer ID"] ||
          "",

    name:
      type === "supplier"
        ? row["Supplier Name"] ||
          ""
        : row["Customer Name"] ||
          "",

    phone:
      row.Contact ||
      "",

    email:
      row.Email ||
      "",

    address:
      row.Address ||
      "",

    gst:
      row["GST/VAT"] ||
      "",

    state:
      row.State ||
      "",

    city:
      row.City ||
      "",

    openingBalance:
      Number(
        row[
          "Opening Balance"
        ] || 0
      ),

    status:
      row.Status ||
      "Active"
  };
}


function mapPurchaseFromApi(
  row
) {
  return {
    id:
      row["Purchase ID"] ||
      "",

    date:
      row.Date ||
      "",

    invoice:
      row["Invoice No"] ||
      "",

    supplierId:
      row["Supplier ID"] ||
      "",

    supplierName:
      row["Supplier Name"] ||
      "",

    tyreId:
      row["Tyre ID"] ||
      "",

    qty:
      Number(
        row.Qty || 0
      ),

    rate:
      Number(
        row["Purchase Rate"] ||
          0
      ),

    amount:
      Number(
        row.Amount || 0
      ),

    warehouseId:
      row["Warehouse ID"] ||
      "",

    locationId:
      row["Location ID"] ||
      "",

    condition:
      row.Condition ||
      "New",

    paymentStatus:
      row[
        "Payment Status"
      ] ||
      "Pending",

    remarks:
      row.Remarks ||
      ""
  };
}


function mapTransferFromApi(
  row
) {
  return {
    id:
      row["Transfer ID"] ||
      "",

    date:
      row.Date ||
      "",

    tyreId:
      row["Tyre ID"] ||
      "",

    qty:
      Number(
        row.Qty || 0
      ),

    fromWarehouseId:
      row[
        "From Warehouse ID"
      ] || "",

    fromLocationId:
      row[
        "From Location ID"
      ] || "",

    toWarehouseId:
      row[
        "To Warehouse ID"
      ] || "",

    toLocationId:
      row[
        "To Location ID"
      ] || "",

    condition:
      row.Condition ||
      "New",

    remarks:
      row.Remarks ||
      ""
  };
}


function mapSaleFromApi(
  row
) {
  return {
    id:
      row["Sale ID"] ||
      "",

    date:
      row.Date ||
      "",

    invoice:
      row["Invoice No"] ||
      "",

    customerId:
      row["Customer ID"] ||
      "",

    customerName:
      row["Customer Name"] ||
      "",

    tyreId:
      row["Tyre ID"] ||
      "",

    qty:
      Number(
        row.Qty || 0
      ),

    rateType:
      row["Rate Type"] ||
      "A",

    rate:
      Number(
        row["Unit Rate"] ||
          0
      ),

    amount:
      Number(
        row.Amount || 0
      ),

    warehouseId:
      row["Warehouse ID"] ||
      "",

    locationId:
      row["Location ID"] ||
      "",

    condition:
      row.Condition ||
      "New",

    remarks:
      row.Remarks ||
      ""
  };
}


function mapVehicleFromApi(
  row
) {
  return {
    id:
      row["Vehicle ID"] ||
      "",

    make:
      row.Make ||
      "",

    model:
      row.Model ||
      "",

    variant:
      row.Variant ||
      "",

    yearFrom:
      row["Year From"] ||
      "",

    yearTo:
      row["Year To"] ||
      "",

    year:
      row["Year From"] ||
      "",

    segment:
      row["Vehicle Type"] ||
      "",

    frontSize:
      row[
        "Original Front Size"
      ] || "",

    rearSize:
      row[
        "Original Rear Size"
      ] || "",

    notes:
      row.Notes ||
      "",

    status:
      row.Status ||
      "Active"
  };
}


function mapFitmentFromApi(
  row
) {
  return {
    id:
      row["Fitment ID"] ||
      "",

    vehicleId:
      row["Vehicle ID"] ||
      "",

    make:
      row.Make ||
      "",

    model:
      row.Model ||
      "",

    variant:
      row.Variant ||
      "",

    tyreSize:
      row["Original Size"] ||
      "",

    alternative:
      row["Alternative Size"] ||
      "",

    fitmentType:
      row["Fitment Type"] ||
      "Alternative",

    reason:
      row[
        "Why Alternative"
      ] || "",

    frontRear:
      row["Front/Rear"] ||
      "Both",

    load:
      row["Load Index"] ||
      "",

    speed:
      row["Speed Rating"] ||
      "",

    notes:
      row.Notes ||
      "",

    status:
      row.Status ||
      "Active"
  };
}


function mapReceiptFromApi(
  row
) {
  return {
    id:
      row["Receipt ID"] ||
      "",

    date:
      row.Date ||
      "",

    customerId:
      row["Customer ID"] ||
      "",

    customerName:
      row["Customer Name"] ||
      "",

    invoice:
      row["Invoice No"] ||
      "",

    mode:
      row["Payment Mode"] ||
      "Cash",

    amount:
      Number(
        row[
          "Amount Received"
        ] || 0
      ),

    reference:
      row.Reference ||
      "",

    remarks:
      row.Remarks ||
      ""
  };
}


function mapPaymentFromApi(
  row
) {
  return {
    id:
      row["Payment ID"] ||
      "",

    date:
      row.Date ||
      "",

    supplierId:
      row["Supplier ID"] ||
      "",

    supplierName:
      row["Supplier Name"] ||
      "",

    invoice:
      row["Invoice No"] ||
      "",

    mode:
      row["Payment Mode"] ||
      "Cash",

    amount:
      Number(
        row[
          "Amount Paid"
        ] || 0
      ),

    reference:
      row.Reference ||
      "",

    remarks:
      row.Remarks ||
      ""
  };
}
/* =========================================================
   COMMON HELPERS
========================================================= */

function money(value) {
  return (
    "₹" +
    Number(
      value || 0
    ).toLocaleString(
      "en-IN",
      {
        maximumFractionDigits: 2
      }
    )
  );
}


function esc(value) {
  return String(
    value ?? ""
  ).replace(
    /[&<>"']/g,
    function (m) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[m];
    }
  );
}


function uid(prefix) {
  return (
    prefix +
    Date.now()
      .toString(36)
      .toUpperCase() +
    Math.floor(
      Math.random() * 1000
    )
  );
}


function toast(message) {
  const element =
    document.getElementById(
      "toast"
    );

  if (!element) {
    alert(message);
    return;
  }

  element.textContent =
    message;

  element.classList.add(
    "show"
  );

  setTimeout(
    function () {
      element.classList.remove(
        "show"
      );
    },
    2500
  );
}


function closeModal() {
  const element =
    document.getElementById(
      "modal"
    );

  if (element) {
    element.classList.add(
      "hidden"
    );
  }
}


function modal(
  title,
  body
) {
  const modalElement =
    document.getElementById(
      "modal"
    );

  const bodyElement =
    document.getElementById(
      "modalBody"
    );

  if (
    !modalElement ||
    !bodyElement
  ) {
    return;
  }

  bodyElement.innerHTML =
    `<h3>${esc(title)}</h3>` +
    body;

  modalElement.classList.remove(
    "hidden"
  );
}


function sum(
  array,
  key
) {
  return array.reduce(
    function (
      total,
      item
    ) {
      return (
        total +
        Number(
          item[key] || 0
        )
      );
    },
    0
  );
}


function tyre(id) {
  return db.tyres.find(
    function (item) {
      return (
        String(item.id) ===
        String(id)
      );
    }
  );
}


function warehouse(id) {
  return db.warehouses.find(
    function (item) {
      return (
        String(item.id) ===
        String(id)
      );
    }
  );
}


function getLocation(id) {
  return db.locations.find(
    function (item) {
      return (
        String(item.id) ===
        String(id)
      );
    }
  );
}


function totalStock(
  tyreId
) {
  return db.inventory
    .filter(
      function (item) {
        return (
          String(
            item.tyreId
          ) ===
          String(
            tyreId
          )
        );
      }
    )
    .reduce(
      function (
        total,
        item
      ) {
        return (
          total +
          Number(
            item.qty || 0
          )
        );
      },
      0
    );
}


function stockAt(
  tyreId,
  warehouseId,
  locationId
) {
  const item =
    db.inventory.find(
      function (row) {
        return (
          String(
            row.tyreId
          ) ===
          String(
            tyreId
          ) &&
          String(
            row.warehouseId
          ) ===
          String(
            warehouseId
          ) &&
          String(
            row.locationId
          ) ===
          String(
            locationId
          )
        );
      }
    );

  return item
    ? Number(
        item.qty || 0
      )
    : 0;
}


/* =========================================================
   BACKEND DATA LOADING
========================================================= */

async function loadBackendData() {
  try {

    const settled =
      await Promise.allSettled([
        apiGet(
          "getData",
          {
            module:
              "users"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "tyres"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "warehouses"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "locations"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "suppliers"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "customers"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "purchases"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "transfers"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "sales"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "rates"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "vehicles"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "fitments"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "receipts"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "payments"
          }
        ),

        apiGet(
          "getData",
          {
            module:
              "transactions"
          }
        ),

        apiGet(
          "inventory"
        )
      ]);

    const failed = [];
    const results = settled.map(function (r, i) {
      if (r.status === "fulfilled") return r.value;
      failed.push(i);
      console.error("Module load failed:", i, r.reason);
      return null;
    });

    if (failed.length === settled.length) throw settled[0].reason;


    const usersData =
      results[0];

    const tyresData =
      results[1];

    const warehousesData =
      results[2];

    const locationsData =
      results[3];

    const suppliersData =
      results[4];

    const customersData =
      results[5];

    const purchasesData =
      results[6];

    const transfersData =
      results[7];

    const salesData =
      results[8];

    const ratesData =
      results[9];

    const vehiclesData =
      results[10];

    const fitmentsData =
      results[11];

    const receiptsData =
      results[12];

    const paymentsData =
      results[13];

    const transactionsData =
      results[14];

    const inventoryData =
      results[15];


    if (
      usersData &&
      usersData.data
    ) {
      db.users =
        usersData.data.map(
          function (row) {
            return {
              id:
                row[
                  "User ID"
                ] || "",
              name:
                row[
                  "Full Name"
                ] || "",
              username:
                row.Username ||
                "",
              role:
                row.Role ||
                "User",
              status:
                row.Status ||
                "Active"
            };
          }
        );
    }


    if (
      tyresData &&
      tyresData.data
    ) {
      db.tyres =
        tyresData.data.map(
          mapTyreFromApi
        );
    }


    if (
      warehousesData &&
      warehousesData.data
    ) {
      db.warehouses =
        warehousesData.data.map(
          mapWarehouseFromApi
        );
    }


    if (
      locationsData &&
      locationsData.data
    ) {
      db.locations =
        locationsData.data.map(
          mapLocationFromApi
        );
    }


    if (
      suppliersData &&
      suppliersData.data
    ) {
      db.suppliers =
        suppliersData.data.map(
          function (row) {
            return mapPartyFromApi(
              row,
              "supplier"
            );
          }
        );
    }


    if (
      customersData &&
      customersData.data
    ) {
      db.customers =
        customersData.data.map(
          function (row) {
            return mapPartyFromApi(
              row,
              "customer"
            );
          }
        );
    }


    if (
      purchasesData &&
      purchasesData.data
    ) {
      db.purchases =
        purchasesData.data.map(
          mapPurchaseFromApi
        );
    }


    if (
      transfersData &&
      transfersData.data
    ) {
      db.transfers =
        transfersData.data.map(
          mapTransferFromApi
        );
    }


    if (
      salesData &&
      salesData.data
    ) {
      db.sales =
        salesData.data.map(
          mapSaleFromApi
        );
    }


    if (
      ratesData &&
      ratesData.data
    ) {
      db.rates =
        ratesData.data;
    }


    if (
      vehiclesData &&
      vehiclesData.data
    ) {
      db.vehicles =
        vehiclesData.data.map(
          mapVehicleFromApi
        );
    }


    if (
      fitmentsData &&
      fitmentsData.data
    ) {
      db.fitments =
        fitmentsData.data.map(
          mapFitmentFromApi
        );
    }


    if (
      receiptsData &&
      receiptsData.data
    ) {
      db.receipts =
        receiptsData.data.map(
          mapReceiptFromApi
        );
    }


    if (
      paymentsData &&
      paymentsData.data
    ) {
      db.payments =
        paymentsData.data.map(
          mapPaymentFromApi
        );
    }


    if (
      transactionsData &&
      transactionsData.data
    ) {
      db.transactions =
        transactionsData.data;
    }


    if (
      inventoryData &&
      inventoryData.data
    ) {
      db.inventory =
        inventoryData.data.map(
          function (row) {
            return {
              id:
                uid("STK"),

              tyreId:
                row[
                  "Tyre ID"
                ] || "",

              warehouseId:
                row[
                  "Warehouse ID"
                ] || "",

              locationId:
                row[
                  "Location ID"
                ] || "",

              qty:
                Number(
                  row.Quantity ||
                    0
                ),

              condition:
                row.Condition ||
                "New",

              stockValue:
                Number(
                  row[
                    "Stock Value"
                  ] || 0
                ),

              reorder:
                Number(
                  row[
                    "Reorder Level"
                  ] || 0
                ),

              status:
                row[
                  "Stock Status"
                ] || "OK"
            };
          }
        );
    }


    saveDB();

    if (failed.length) {
      const names = ["users", "tyres", "warehouses", "locations", "suppliers", "customers", "purchases", "transfers", "sales", "rates", "vehicles", "fitments", "receipts", "payments", "transactions", "inventory"];
      toast("Load nahi hua: " + failed.map(function (i) { return names[i]; }).join(", "));
    }

    return true;

  } catch (error) {

    console.error(
      "Backend data load failed:",
      error
    );

    toast(
      "Backend connected nahi ho paaya. Local data dikhaya ja raha hai."
    );

    return false;
  }
}


/* =========================================================
   REFRESH SINGLE MODULE
========================================================= */

async function refreshTyres() {
  try {

    const result =
      await apiGet(
        "getData",
        {
          module:
            "tyres"
        }
      );

    db.tyres =
      (result.data || [])
        .map(
          mapTyreFromApi
        );

    saveDB();

    return true;

  } catch (error) {

    console.error(
      error
    );

    toast(
      "Tyre data refresh failed."
    );

    return false;
  }
}


async function refreshInventory() {
  try {

    const result =
      await apiGet(
        "inventory"
      );

    db.inventory =
      (result.data || [])
        .map(
          function (row) {
            return {
              id:
                uid("STK"),

              tyreId:
                row[
                  "Tyre ID"
                ] || "",

              warehouseId:
                row[
                  "Warehouse ID"
                ] || "",

              locationId:
                row[
                  "Location ID"
                ] || "",

              qty:
                Number(
                  row.Quantity ||
                    0
                ),

              condition:
                row.Condition ||
                "New",

              stockValue:
                Number(
                  row[
                    "Stock Value"
                  ] || 0
                ),

              reorder:
                Number(
                  row[
                    "Reorder Level"
                  ] || 0
                ),

              status:
                row[
                  "Stock Status"
                ] || "OK"
            };
          }
        );

    saveDB();

    return true;

  } catch (error) {

    console.error(
      error
    );

    return false;
  }
}


/* =========================================================
   POST/WRITE VIA GET
========================================================= */

async function apiWrite(
  action,
  data = {}
) {

  const params = {
    ...data
  };

  try {

    const result =
      await apiGet(
        action,
        params
      );

    return result;

  } catch (error) {

    console.error(
      "Write failed:",
      error
    );

    throw error;
  }
}


/* =========================================================
   TABLE HELPER
========================================================= */

function table(
  headers,
  rows
) {

  if (!rows.length) {
    return `
      <div class="empty">
        No records found.
      </div>
    `;
  }

  return `
    <div class="table-wrap">

      <table class="table">

        <thead>

          <tr>

            ${headers
              .map(
                function (
                  header
                ) {
                  return `
                    <th>
                      ${esc(
                        header
                      )}
                    </th>
                  `;
                }
              )
              .join("")}

          </tr>

        </thead>

        <tbody>

          ${rows.join("")}

        </tbody>

      </table>

    </div>
  `;
}


function actionButtons(
  editCode,
  deleteCode
) {

  return `
    <div class="actions">

      ${
        editCode
          ? `
            <button
              class="icon-btn"
              type="button"
              onclick="${editCode}"
            >
              ✏️
            </button>
          `
          : ""
      }

      ${
        deleteCode
          ? `
            <button
              class="icon-btn del"
              type="button"
              onclick="${deleteCode}"
            >
              🗑️
            </button>
          `
          : ""
      }

    </div>
  `;
}


function pageHead(
  title,
  buttonHtml
) {

  return `
    <div class="page-head">

      <div>
        <h3>
          ${esc(title)}
        </h3>
      </div>

      ${
        buttonHtml ||
        ""
      }

    </div>
  `;
}


/* =========================================================
   MAIN RENDER
========================================================= */

function render() {

  const titles = {

    dashboard:
      "Dashboard",

    inventory:
      "Live Inventory",

    tyres:
      "Tyre Master",

    warehouses:
      "Warehouses",

    suppliers:
      "Suppliers",

    customers:
      "Customers",

    purchases:
      "Purchases",

    transfers:
      "Warehouse Transfer",

    sales:
      "Sales",

    rates:
      "A / B / C Rates",

    fitment:
      "Vehicle Fitment",

    receipts:
      "Receipts",

    payments:
      "Payments",

    reports:
      "Reports",

    users:
      "Users",

    locations:
      "Locations",

    tally:
      "Tyre Tally",

    quotation:
      "Quotation Manager"
  };


  const title =
    titles[
      currentPage
    ] ||
    "Dashboard";


  const pageTitle =
    document.getElementById(
      "pageTitle"
    );

  const breadcrumb =
    document.getElementById(
      "breadcrumb"
    );

  const content =
    document.getElementById(
      "content"
    );


  if (pageTitle) {
    pageTitle.textContent =
      title;
  }


  if (breadcrumb) {
    breadcrumb.textContent =
      "CHAURASIA TYRES / " +
      title;
  }


  document
    .querySelectorAll(
      "#nav button[data-page]"
    )
    .forEach(
      function (button) {

        button.classList.toggle(
          "active",
          button.dataset.page ===
            currentPage
        );

      }
    );


  if (!content) {
    console.error(
      "Content element not found."
    );
    return;
  }


  const renderFunction =
    pages[
      currentPage
    ];


  if (
    typeof renderFunction ===
    "function"
  ) {

    content.innerHTML =
      renderFunction();

  }
}


/* =========================================================
   DASHBOARD
========================================================= */

function dashboardPage() {

  const totalQuantity =
    sum(
      db.inventory,
      "qty"
    );


  const totalTyres =
    db.tyres.length;


  const lowStock =
    db.tyres.filter(
      function (item) {

        return (
          totalStock(
            item.id
          ) <=
          Number(
            item.reorder ||
              0
          )
        );

      }
    ).length;


  const stockValue =
    db.inventory.reduce(
      function (
        total,
        stock
      ) {

        const item =
          tyre(
            stock.tyreId
          );

        return (
          total +
          Number(
            stock.qty || 0
          ) *
            Number(
              item?.purchaseRate ||
                0
            )
        );

      },
      0
    );


  return `

    <div class="kpi-grid">

      <div class="kpi">

        <div class="icon">
          🛞
        </div>

        <div class="muted">
          Total Stock Units
        </div>

        <div class="metric">
          ${totalQuantity.toLocaleString(
            "en-IN"
          )}
        </div>

      </div>


      <div class="kpi">

        <div class="icon">
          📋
        </div>

        <div class="muted">
          Tyre SKUs
        </div>

        <div class="metric">
          ${totalTyres}
        </div>

      </div>


      <div class="kpi">

        <div class="icon">
          ⚠️
        </div>

        <div class="muted">
          Reorder Alerts
        </div>

        <div class="metric">
          ${lowStock}
        </div>

      </div>


      <div class="kpi">

        <div class="icon">
          💰
        </div>

        <div class="muted">
          Stock Value
        </div>

        <div class="metric">
          ${money(
            stockValue
          )}
        </div>

      </div>

    </div>


    <div class="two-col">

      <div>

        ${pageHead(
          "Stock Overview"
        )}

        <div class="card">

          <p class="muted">
            Current inventory:
            ${totalQuantity}
            units
          </p>

          <p class="muted">
            Tyre SKUs:
            ${totalTyres}
          </p>

          <p class="muted">
            Low stock:
            ${lowStock}
          </p>

          <p class="muted">
            Stock value:
            ${money(
              stockValue
            )}
          </p>

        </div>

      </div>


      <div>

        ${pageHead(
          "Quick Actions"
        )}

        <div class="card">

          <div class="toolbar">

            <button
              class="btn primary"
              type="button"
              onclick="openPurchase()"
            >
              + Purchase
            </button>


            <button
              class="btn blue"
              type="button"
              onclick="openTransfer()"
            >
              ↔ Transfer
            </button>


            <button
              class="btn light"
              type="button"
              onclick="openSale()"
            >
              + Sale
            </button>


            <button
              class="btn light"
              type="button"
              onclick="openTyre()"
            >
              + Tyre
            </button>

          </div>

        </div>

      </div>

    </div>

  `;
}


/* =========================================================
   PAGE MAP
========================================================= */

const pages = {

  dashboard:
    dashboardPage
};
/* =========================================================
   FORM SYSTEM
========================================================= */

function formFields(
  fields,
  values = {}
) {
  return `
    <div class="grid-form">

      ${fields
        .map(function (field) {

          const value =
            values[field.key] ??
            "";

          const className =
            field.full
              ? "full"
              : "";

          if (field.type === "selectOther") {
            const seen = {};
            const list = [];
            (field.options || []).concat(
              field.strict ? [] : (db.tyres || []).map(function (t) { return t[field.key]; })
            ).concat([value]).forEach(function (o) {
              const v = String(o || "").trim();
              const k = v.toLowerCase();
              if (v && k !== "other" && !seen[k]) { seen[k] = 1; list.push(v); }
            });
            const cur = String(value || "").trim().toLowerCase();
            return `
              <label class="${className}">
                ${esc(field.label)}
                <select id="f_${field.key}" onchange="toggleOtherField('${field.key}')">
                  <option value="">-- Select --</option>
                  ${list.map(function (o) {
                    return '<option value="' + esc(o) + '"' + (o.toLowerCase() === cur ? " selected" : "") + ">" + esc(o) + "</option>";
                  }).join("")}
                  <option value="OTHER">OTHER (type new)</option>
                </select>
                <input id="f_${field.key}_other" class="hidden" placeholder="Type new ${esc(field.label)}" autocomplete="off">
              </label>
            `;
          }

          if (field.type === "datalist") {
            return `
              <label class="${className}">
                ${esc(field.label)}
                <input
                  id="f_${field.key}"
                  list="dl_${field.key}"
                  value="${esc(value)}"
                  placeholder="Select or type new"
                  autocomplete="off"
                  ${field.required === false ? "" : "required"}
                >
                <datalist id="dl_${field.key}">
                  ${(field.options || []).map(function (o) {
                    return '<option value="' + esc(o) + '"></option>';
                  }).join("")}
                </datalist>
              </label>
            `;
          }

          if (
            field.type ===
            "select"
          ) {
            return `
              <label
                class="${className}"
              >

                ${esc(
                  field.label
                )}

                <select
                  id="f_${field.key}"
                >

                  ${(field.options || [])
                    .map(
                      function (
                        option
                      ) {

                        const optionValue =
                          typeof option ===
                          "object"
                            ? option.value
                            : option;

                        const optionLabel =
                          typeof option ===
                          "object"
                            ? option.label
                            : option;

                        const selected =
                          String(
                            value
                          ) ===
                          String(
                            optionValue
                          )
                            ? "selected"
                            : "";

                        return `
                          <option
                            value="${esc(
                              optionValue
                            )}"
                            ${selected}
                          >
                            ${esc(
                              optionLabel
                            )}
                          </option>
                        `;
                      }
                    )
                    .join("")}

                </select>

              </label>
            `;
          }

          return `
            <label
              class="${className}"
            >

              ${esc(
                field.label
              )}

              <input
                id="f_${field.key}"
                type="${
                  field.type ||
                  "text"
                }"
                value="${esc(
                  value
                )}"
                ${
                  field.required ===
                  false
                    ? ""
                    : "required"
                }
              >

            </label>
          `;
        })
        .join("")}

    </div>
  `;
}


function toggleOtherField(key) {
  const sel = document.getElementById("f_" + key);
  const o = document.getElementById("f_" + key + "_other");
  if (!sel || !o) return;
  o.classList.toggle("hidden", sel.value !== "OTHER");
  if (sel.value === "OTHER") o.focus();
}


function getForm(
  fields
) {
  const output = {};

  fields.forEach(
    function (field) {

      const element =
        document.getElementById(
          "f_" +
          field.key
        );

      let val = element ? element.value : "";
      if (val === "OTHER") {
        const o = document.getElementById("f_" + field.key + "_other");
        val = o ? o.value.trim() : "";
      }
      output[field.key] = val;
    }
  );

  return output;
}


/* =========================================================
   TYRE MASTER
========================================================= */

function openTyre(
  id = ""
) {

  const existing =
    db.tyres.find(
      function (item) {
        return (
          String(
            item.id
          ) ===
          String(id)
        );
      }
    ) || {};

  const whOpts = [{ value: "", label: "-- Select --" }].concat(
    db.warehouses.map(function (w) {
      return { value: w.id, label: w.name };
    })
  );

  const blockOpts = [{ value: "", label: "-- Select --" }].concat(
    MASTER.blocks.map(function (b) {
      return { value: "Block " + b, label: "Block " + b };
    })
  );

  /* Priority order: 1 Item, 2 Type, 3 Category, 4 Make/Brand/Country,
     5 Condition, 6 Repairing, 7 Grade, 8 Stock, 9 Location, 10 Block No. */
  const fields = [
    { key: "size", label: "1. Item (Tyre Size)" },
    { key: "tyreType", label: "2. Type", type: "selectOther", options: MASTER.tyreTypes.concat(["Tyre", "New", "Used", "Retread"]), required: false },
    { key: "category", label: "3. Category", type: "selectOther", options: MASTER.categories, required: false },
    { key: "brand", label: "4. Make / Brand / Country", type: "selectOther", options: MASTER.brands, strict: true },
    { key: "condition", label: "5. Condition", type: "select", options: ["New", "Used", "Retread", "Damaged"] },
    { key: "repairing", label: "6. Repairing", type: "selectOther", options: MASTER.repairing, required: false, strict: true },
    { key: "grade", label: "7. Grade", type: "selectOther", options: MASTER.grades, required: false }
  ]
    .concat(
      id
        ? []
        : [
            { key: "openStock", label: "8. Stock (Opening Qty)", type: "number", required: false },
            { key: "whId", label: "9. Location (Godown)", type: "select", options: whOpts },
            { key: "block", label: "10. Block No.", type: "select", options: blockOpts }
          ]
    )
    .concat([
      { key: "purchaseRate", label: "Purchase Rate", type: "number" },
      { key: "aRate", label: "A Rate", type: "number" },
      { key: "bRate", label: "B Rate", type: "number" },
      { key: "cRate", label: "C Rate", type: "number" },
      { key: "reorder", label: "Reorder Level", type: "number" }
    ]);


  modal(
    id
      ? "Edit Tyre"
      : "Add Tyre",

    formFields(
      fields,
      existing
    ) +
    (id
      ? '<p class="muted" style="margin-top:12px">Stock, Location aur Block Purchase / Transfer se change hote hain.</p>'
      : "") +

    `
      <div
        class="form-actions"
      >

        <button
          class="btn light"
          type="button"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          type="button"
          onclick="saveTyreFromApp('${esc(
            id
          )}')"
        >
          Save Tyre
        </button>

      </div>
    `
  );
}


/* =========================================================
   SAVE TYRE TO GOOGLE SHEET
========================================================= */

async function saveTyreFromApp(
  id = ""
) {

  const fields = [

    { key: "brand" },
    { key: "pattern" },
    { key: "size" },
    { key: "rim" },
    { key: "load" },
    { key: "speed" },
    { key: "position" },
    { key: "type" },
    { key: "tyreType" },
    { key: "grade" },
    { key: "category" },
    { key: "repairing" },
    { key: "condition" },
    { key: "dot" },
    { key: "serial" },
    { key: "purchaseRate" },
    { key: "aRate" },
    { key: "bRate" },
    { key: "cRate" },
    { key: "reorder" },
    { key: "pic" },
    { key: "openStock" },
    { key: "whId" },
    { key: "block" }

  ];


  const data =
    getForm(fields);

  /* Form se hataye gaye fields: edit par purani value waisi hi rahe */
  const old = tyre(id) || {};
  ["pic", "pattern", "rim", "load", "speed", "position", "type", "dot", "serial"].forEach(
    function (k) { data[k] = old[k] ?? ""; }
  );

  const openQty = Number(data.openStock || 0);
  let openLoc = null;

  if (!id && openQty > 0) {
    if (!data.whId) {
      toast("Stock ke liye Location (Godown) select karein.");
      return;
    }
    if (!data.block) {
      toast("Stock ke liye Block No. select karein.");
      return;
    }
    openLoc = db.locations.find(function (l) {
      return (
        String(l.warehouseId) === String(data.whId) &&
        String(l.rack || "").trim().toLowerCase() === String(data.block).trim().toLowerCase()
      );
    });
    if (!openLoc) {
      toast(data.block + " is godown mein nahi bana hai. Pehle Warehouses > Setup Godowns & Blocks chalayein.");
      return;
    }
  }

  if (!data.brand) {
    toast(
      "Brand is required."
    );
    return;
  }


  if (!data.size) {
    toast(
      "Tyre Size is required."
    );
    return;
  }


  data.rim =
    data.rim || "";

  data.load =
    data.load || "";

  data.speed =
    data.speed || "";


  const payload = {

    "Tyre ID":
      id ||
      "",

    "Brand":
      data.brand,

    "Pattern":
      data.pattern,

    "Size":
      data.size,

    "Rim Size":
      data.rim,

    "Load Index":
      data.load,

    "Speed Rating":
      data.speed,

    "Position":
      data.position,

    "Tube Type":
      data.type,

    "Tyre Type": data.tyreType || "Tyre",
    "Grade": data.grade,
    "Category": data.category,
    "Repairing": data.repairing,

    "Condition":
      data.condition,

    "DOT":
      data.dot,

    "Serial No":
      data.serial,

    "Purchase Rate":
      Number(
        data.purchaseRate ||
          0
      ),

    "A Rate":
      Number(
        data.aRate ||
          0
      ),

    "B Rate":
      Number(
        data.bRate ||
          0
      ),

    "C Rate":
      Number(
        data.cRate ||
          0
      ),

    "Reorder Level":
      Number(
        data.reorder ||
          0
      ),

    "Pic":
      String(data.pic || "").trim(),

    "Status":
      "Active",

    User:
      "Admin"
  };


  const button =
    document.querySelector(
      "#modal .btn.primary"
    );

  if (button) {
    button.disabled =
      true;

    button.textContent =
      "Saving...";
  }


  try {

    const knownIds = new Set(
      db.tyres.map(function (t) { return String(t.id); })
    );

    const result =
      await apiWrite(
        "saveTyre",
        payload
      );


    await refreshTyres();


    let stockNote = "";

    if (!id && openQty > 0 && openLoc) {
      const created = db.tyres.filter(function (t) {
        return !knownIds.has(String(t.id));
      });
      const newTyre = created[created.length - 1];

      if (!newTyre) {
        stockNote = " Opening stock add nahi hua (naya tyre nahi mila).";
      } else {
        try {
          await apiWrite("purchase", {
            "Supplier ID": "",
            "Supplier Name": "Opening Stock",
            "Invoice No": "OPENING",
            "Tyre ID": newTyre.id,
            Qty: openQty,
            "Purchase Rate": Number(data.purchaseRate || 0),
            "Warehouse ID": data.whId,
            "Location ID": openLoc.id,
            Condition: data.condition,
            "Payment Status": "Paid",
            Remarks: "Opening stock",
            User: "Admin"
          });
          await refreshInventory();
          stockNote = " Opening stock add ho gaya.";
        } catch (stockError) {
          console.error(stockError);
          stockNote = " Tyre save ho gaya, par opening stock fail: " + (stockError.message || "error") + " (Purchases se add karein).";
        }
      }
    }


    closeModal();

    render();


    toast(
      (id
        ? "Tyre updated successfully."
        : "Tyre added successfully.") + stockNote
    );


    console.log(
      "Tyre saved:",
      result
    );


  } catch (error) {

    console.error(
      "Tyre save failed:",
      error
    );


    toast(
      error.message ||
        "Tyre save failed."
    );


    if (button) {
      button.disabled =
        false;

      button.textContent =
        "Save Tyre";
    }
  }
}


/* =========================================================
   DELETE TYRE
========================================================= */

async function deleteTyre(
  id
) {

  const stock =
    totalStock(id);


  if (stock > 0) {

    toast(
      "Tyre cannot be deleted while stock exists."
    );

    return;
  }


  const confirmed =
    confirm(
      "Delete this tyre?"
    );


  if (!confirmed) {
    return;
  }


  /*
   * Delete API will be added in the
   * final backend CRUD phase.
   *
   * For now we deliberately do not
   * remove the Google Sheet record.
   */

  toast(
    "Delete function will be enabled in the final CRUD phase."
  );
}


/* =========================================================
   TYRE PAGE
========================================================= */

function tyreStockInfo(tyreId) {
  const rows = db.inventory.filter(function (s) {
    return String(s.tyreId) === String(tyreId) && Number(s.qty || 0) !== 0;
  });
  const whs = [];
  const blocks = [];
  rows.forEach(function (s) {
    const w = warehouse(s.warehouseId);
    const l = getLocation(s.locationId);
    const wn = w ? w.name : s.warehouseId;
    const bn = l ? (l.rack || l.name || l.id) : "";
    if (wn && whs.indexOf(wn) < 0) whs.push(wn);
    if (bn && blocks.indexOf(bn) < 0) blocks.push(bn);
  });
  return { qty: totalStock(tyreId), wh: whs.join(", "), block: blocks.join(", ") };
}


function tyrePicCell(url) {
  const u = String(url || "").trim();
  if (!/^https?:\/\//i.test(u)) return "";
  return (
    '<a href="' + esc(u) + '" target="_blank" rel="noopener">' +
    '<img src="' + esc(u) + '" alt="Pic" loading="lazy" ' +
    'style="width:42px;height:42px;object-fit:cover;border-radius:6px;border:1px solid var(--border)" ' +
    "onerror=\"this.style.display='none';this.insertAdjacentText('afterend','Open')\"></a>"
  );
}


pages.tyres =
  function () {

    const rows =
      db.tyres.map(
        function (item) {

          const info = tyreStockInfo(item.id);

          return `
            <tr>
              <td>${esc(item.size)}</td>
              <td>${esc(item.tyreType)}</td>
              <td>${esc(item.category)}</td>
              <td>${esc(item.brand)}</td>
              <td>${esc(item.condition)}</td>
              <td>${esc(item.repairing)}</td>
              <td>${esc(item.grade)}</td>
              <td><b>${info.qty}</b></td>
              <td>${esc(info.wh)}</td>
              <td>${esc(info.block)}</td>
              <td>${tyrePicCell(item.pic)}</td>
              <td>${esc(item.id)}</td>
              <td>${esc(item.pattern)}</td>
              <td>${money(item.purchaseRate)}</td>
              <td>${money(item.aRate)}</td>
              <td>${money(item.bRate)}</td>
              <td>${money(item.cRate)}</td>
              <td>${Number(item.reorder || 0)}</td>
              <td>
                ${actionButtons(
                  `openTyre('${esc(item.id)}')`,
                  `deleteTyre('${esc(item.id)}')`
                )}
              </td>
            </tr>
          `;
        }
      );


    return `

      ${pageHead(
        "Tyre Master",
        `
          <button
            class="btn primary"
            type="button"
            onclick="openTyre()"
          >
            + Add Tyre
          </button>
        `
      )}


      <div
        class="toolbar"
      >

        <input
          id="tyreSearch"
          type="text"
          placeholder="Search item / type / category / brand / grade / godown / block..."
          oninput="filterTable(
            'tyreSearch',
            'tyreTable'
          )"
        >

      </div>


      <div
        id="tyreTable"
      >

        ${table(
          [
            "Item",
            "Type",
            "Category",
            "Make / Brand / Country",
            "Condition",
            "Repairing",
            "Grade",
            "Stock",
            "Location",
            "Block No.",
            "Pic",
            "Tyre ID",
            "Pattern",
            "Purchase Rate",
            "A Rate",
            "B Rate",
            "C Rate",
            "Reorder",
            "Actions"
          ],
          rows
        )}

      </div>

    `;
  };


/* =========================================================
   TABLE FILTER
========================================================= */

function filterTable(
  inputId,
  containerId
) {

  const input =
    document.getElementById(
      inputId
    );


  if (!input) {
    return;
  }


  const value =
    input.value
      .toLowerCase()
      .trim();


  const rows =
    document.querySelectorAll(
      "#" +
        containerId +
        " tbody tr"
    );


  rows.forEach(
    function (row) {

      const text =
        row.innerText
          .toLowerCase();

      row.style.display =
        text.includes(
          value
        )
          ? ""
          : "none";
    }
  );
}


/* =========================================================
   START BACKEND SYNC
========================================================= */

async function startBackendSync() {

  try {

    await loadBackendData();

    render();

    console.log(
      "Google Sheet backend sync completed."
    );

  } catch (error) {

    console.error(
      "Backend startup sync error:",
      error
    );

    render();
  }
}
/* =========================================================
   WAREHOUSE
========================================================= */

function openWarehouse(id = "") {

  const existing =
    db.warehouses.find(
      function (item) {
        return String(item.id) === String(id);
      }
    ) || {};

  const fields = [
    {
      key: "name",
      label: "Warehouse Name"
    },
    {
      key: "code",
      label: "Code",
      required: false
    },
    {
      key: "city",
      label: "City / Branch",
      required: false
    },
    {
      key: "manager",
      label: "Manager",
      required: false
    },
    {
      key: "contact",
      label: "Contact",
      required: false
    },
    {
      key: "address",
      label: "Address",
      required: false,
      full: true
    }
  ];

  modal(
    id
      ? "Edit Warehouse"
      : "Add Warehouse",

    formFields(
      fields,
      existing
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          type="button"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          type="button"
          onclick="saveWarehouseFromApp('${esc(
            id
          )}')"
        >
          Save Warehouse
        </button>

      </div>
    `
  );
}


async function saveWarehouseFromApp(
  id = ""
) {

  const data =
    getForm([
      { key: "name" },
      { key: "code" },
      { key: "city" },
      { key: "manager" },
      { key: "contact" },
      { key: "address" }
    ]);

  if (!data.name) {
    toast(
      "Warehouse name is required."
    );
    return;
  }

  try {

    await apiWrite(
      "saveWarehouse",
      {
        "Warehouse ID":
          id,
        "Warehouse Name":
          data.name,
        "Code":
          data.code,
        "Address":
          data.address || data.city,
        "City":
          data.city,
        "Manager":
          data.manager,
        "Contact":
          data.contact,
        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "warehouses"
        }
      );

    db.warehouses =
      (result.data || []).map(
        mapWarehouseFromApi
      );

    if (!id) {
      /* new warehouse: auto-create Block 1-8 locations */
      const nw = db.warehouses.find(function (w) {
        return String(w.name).trim().toLowerCase() === String(data.name).trim().toLowerCase();
      });
      if (nw) {
        for (const b of MASTER.blocks) {
          try {
            await apiWrite("saveLocation", {
              "Location ID": "", "Warehouse ID": nw.id,
              Rack: "Block " + b, Row: "", Bay: "", Bin: "",
              "Location Name": "Block " + b, User: "Admin"
            });
          } catch (e) { console.error(e); }
        }
        const lr = await apiGet("getData", { module: "locations" });
        db.locations = (lr.data || []).map(mapLocationFromApi);
      }
    }

    saveDB();
    closeModal();
    render();

    toast(
      "Warehouse saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.warehouses =
  function () {

    const rows =
      db.warehouses.map(
        function (item) {

          const count =
            db.locations.filter(
              function (location) {
                return (
                  String(
                    location.warehouseId
                  ) ===
                  String(
                    item.id
                  )
                );
              }
            ).length;

          return `
            <tr>

              <td>
                ${esc(item.id)}
              </td>

              <td>
                ${esc(item.name)}
              </td>

              <td>
                ${esc(item.code || "")}
              </td>

              <td>
                ${esc(item.city)}
              </td>

              <td>
                ${esc(item.manager)}
              </td>

              <td>
                ${count}
              </td>

              <td>
                <button
                  class="icon-btn"
                  onclick="openWarehouse('${esc(
                    item.id
                  )}')"
                >
                  ✏️
                </button>
              </td>

            </tr>
          `;
        }
      );

    return `

      ${pageHead(
        "Warehouses",
        `
          <button
            class="btn primary"
            onclick="openWarehouse()"
          >
            + Add Warehouse
          </button>
        `
      )}

      ${table(
        [
          "ID",
          "Warehouse",
          "Code",
          "City",
          "Manager",
          "Locations",
          "Action"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   SUPPLIERS
========================================================= */

function openSupplier(
  id = ""
) {

  const existing =
    db.suppliers.find(
      function (item) {
        return String(item.id) === String(id);
      }
    ) || {};

  const fields = [
    {
      key: "name",
      label: "Supplier Name"
    },
    {
      key: "phone",
      label: "Contact",
      required: false
    },
    {
      key: "email",
      label: "Email",
      required: false
    },
    {
      key: "gst",
      label: "GST/VAT",
      required: false
    },
    {
      key: "state",
      label: "State",
      required: false
    },
    {
      key: "city",
      label: "City",
      required: false
    },
    {
      key: "address",
      label: "Address",
      required: false,
      full: true
    },
    {
      key: "openingBalance",
      label: "Opening Balance",
      type: "number",
      required: false
    }
  ];

  modal(
    id
      ? "Edit Supplier"
      : "Add Supplier",

    formFields(
      fields,
      existing
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveSupplierFromApp('${esc(
            id
          )}')"
        >
          Save Supplier
        </button>

      </div>
    `
  );
}


async function saveSupplierFromApp(
  id = ""
) {

  const data =
    getForm([
      { key: "name" },
      { key: "phone" },
      { key: "email" },
      { key: "gst" },
      { key: "state" },
      { key: "city" },
      { key: "address" },
      { key: "openingBalance" }
    ]);

  if (!data.name) {
    toast(
      "Supplier name is required."
    );
    return;
  }

  try {

    await apiWrite(
      "saveSupplier",
      {
        "Supplier ID":
          id,
        "Supplier Name":
          data.name,
        Contact:
          data.phone,
        Email:
          data.email,
        "GST/VAT":
          data.gst,
        State:
          data.state,
        City:
          data.city,
        Address:
          data.address,
        "Opening Balance":
          Number(
            data.openingBalance ||
              0
          ),
        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "suppliers"
        }
      );

    db.suppliers =
      (result.data || []).map(
        function (row) {
          return mapPartyFromApi(
            row,
            "supplier"
          );
        }
      );

    saveDB();
    closeModal();
    render();

    toast(
      "Supplier saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.suppliers =
  function () {

    const rows =
      db.suppliers.map(
        function (item) {

          return `
            <tr>

              <td>${esc(
                item.id
              )}</td>

              <td>${esc(
                item.name
              )}</td>

              <td>${esc(
                item.phone
              )}</td>

              <td>${esc(
                item.email
              )}</td>

              <td>${esc(
                item.city
              )}</td>

              <td>${money(
                item.openingBalance
              )}</td>

              <td>

                <button
                  class="icon-btn"
                  onclick="openSupplier('${esc(
                    item.id
                  )}')"
                >
                  ✏️
                </button>

              </td>

            </tr>
          `;
        }
      );

    return `

      ${pageHead(
        "Suppliers",
        `
          <button
            class="btn primary"
            onclick="openSupplier()"
          >
            + Add Supplier
          </button>
        `
      )}

      ${table(
        [
          "ID",
          "Supplier",
          "Contact",
          "Email",
          "City",
          "Opening Balance",
          "Action"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   CUSTOMERS
========================================================= */

function openCustomer(
  id = ""
) {

  const existing =
    db.customers.find(
      function (item) {
        return String(item.id) === String(id);
      }
    ) || {};

  const fields = [
    {
      key: "name",
      label: "Customer Name"
    },
    {
      key: "phone",
      label: "Contact",
      required: false
    },
    {
      key: "email",
      label: "Email",
      required: false
    },
    {
      key: "gst",
      label: "GST/VAT",
      required: false
    },
    {
      key: "state",
      label: "State",
      required: false
    },
    {
      key: "city",
      label: "City",
      required: false
    },
    {
      key: "address",
      label: "Address",
      required: false,
      full: true
    },
    {
      key: "openingBalance",
      label: "Opening Balance",
      type: "number",
      required: false
    }
  ];

  modal(
    id
      ? "Edit Customer"
      : "Add Customer",

    formFields(
      fields,
      existing
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveCustomerFromApp('${esc(
            id
          )}')"
        >
          Save Customer
        </button>

      </div>
    `
  );
}


async function saveCustomerFromApp(
  id = ""
) {

  const data =
    getForm([
      { key: "name" },
      { key: "phone" },
      { key: "email" },
      { key: "gst" },
      { key: "state" },
      { key: "city" },
      { key: "address" },
      { key: "openingBalance" }
    ]);

  if (!data.name) {
    toast(
      "Customer name is required."
    );
    return;
  }

  try {

    await apiWrite(
      "saveCustomer",
      {
        "Customer ID":
          id,
        "Customer Name":
          data.name,
        Contact:
          data.phone,
        Email:
          data.email,
        "GST/VAT":
          data.gst,
        State:
          data.state,
        City:
          data.city,
        Address:
          data.address,
        "Opening Balance":
          Number(
            data.openingBalance ||
              0
          ),
        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "customers"
        }
      );

    db.customers =
      (result.data || []).map(
        function (row) {
          return mapPartyFromApi(
            row,
            "customer"
          );
        }
      );

    saveDB();
    closeModal();
    render();

    toast(
      "Customer saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.customers =
  function () {

    const rows =
      db.customers.map(
        function (item) {

          return `
            <tr>

              <td>${esc(
                item.id
              )}</td>

              <td>${esc(
                item.name
              )}</td>

              <td>${esc(
                item.phone
              )}</td>

              <td>${esc(
                item.email
              )}</td>

              <td>${esc(
                item.city
              )}</td>

              <td>${money(
                item.openingBalance
              )}</td>

              <td>

                <button
                  class="icon-btn"
                  onclick="openCustomer('${esc(
                    item.id
                  )}')"
                >
                  ✏️
                </button>

              </td>

            </tr>
          `;
        }
      );

    return `

      ${pageHead(
        "Customers",
        `
          <button
            class="btn primary"
            onclick="openCustomer()"
          >
            + Add Customer
          </button>
        `
      )}

      ${table(
        [
          "ID",
          "Customer",
          "Contact",
          "Email",
          "City",
          "Opening Balance",
          "Action"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   LOCATIONS
========================================================= */

function openLocation(
  id = ""
) {

  const existing =
    db.locations.find(
      function (item) {
        return String(item.id) === String(id);
      }
    ) || {};

  const fields = [
    {
      key: "warehouseId",
      label: "Warehouse",
      type: "select",
      options:
        db.warehouses.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                item.name
            };
          }
        )
    },
    {
      key: "rack",
      label: "Location / Block",
      type: "datalist",
      options: MASTER.blocks.map(function (b) { return "Block " + b; })
    }
  ];

  modal(
    id
      ? "Edit Location"
      : "Add Location",

    formFields(
      fields,
      existing
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveLocationFromApp('${esc(
            id
          )}')"
        >
          Save Location
        </button>

      </div>
    `
  );
}


async function saveLocationFromApp(
  id = ""
) {

  const data =
    getForm([
      { key: "warehouseId" },
      { key: "rack" }
    ]);

  const prev =
    db.locations.find(function (l) {
      return String(l.id) === String(id);
    }) || {};

  if (!data.warehouseId) {
    toast("Warehouse is required.");
    return;
  }

  if (!String(data.rack || "").trim()) {
    toast("Location / Block is required.");
    return;
  }

  try {

    await apiWrite(
      "saveLocation",
      {
        "Location ID":
          id,
        "Warehouse ID":
          data.warehouseId,
        Rack:
          data.rack,
        Row: prev.row || "",
        Bay: prev.bay || "",
        Bin: prev.bin || "",
        "Location Name":
          [data.rack, prev.row, prev.bay, prev.bin].filter(Boolean).join("/"),
        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "locations"
        }
      );

    db.locations =
      (result.data || []).map(
        mapLocationFromApi
      );

    saveDB();
    closeModal();
    render();

    toast(
      "Location saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.locations =
  function () {

    const rows =
      db.locations.map(
        function (item) {

          const wh =
            warehouse(
              item.warehouseId
            );

          return `
            <tr>

              <td>${esc(
                item.id
              )}</td>

              <td>${esc(
                wh?.name || ""
              )}</td>

              <td>${esc(
                item.rack
              )}</td>

              <td>${esc(
                item.row
              )}</td>

              <td>${esc(
                item.bay
              )}</td>

              <td>${esc(
                item.bin
              )}</td>

              <td>${esc(
                item.name
              )}</td>

              <td>

                <button
                  class="icon-btn"
                  onclick="openLocation('${esc(
                    item.id
                  )}')"
                >
                  ✏️
                </button>

              </td>

            </tr>
          `;
        }
      );

    return `

      ${pageHead(
        "Warehouse Locations",
        `
          <button
            class="btn primary"
            onclick="openLocation()"
          >
            + Add Location
          </button>
        `
      )}

      ${table(
        [
          "ID",
          "Warehouse",
          "Rack",
          "Row",
          "Bay",
          "Bin",
          "Location",
          "Action"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   PURCHASE
========================================================= */

pages.purchases =
  function () {

    const rows =
      db.purchases
        .slice()
        .reverse()
        .map(
          function (
            item
          ) {

            const tyreItem =
              tyre(
                item.tyreId
              );

            const supplier =
              db.suppliers.find(
                function (
                  supplierItem
                ) {
                  return (
                    String(
                      supplierItem.id
                    ) ===
                    String(
                      item.supplierId
                    )
                  );
                }
              );

            const wh =
              warehouse(
                item.warehouseId
              );

            return `
              <tr>

                <td>${esc(
                  item.date
                )}</td>

                <td>${esc(
                  item.invoice
                )}</td>

                <td>${esc(
                  supplier?.name ||
                  item.supplierName ||
                  ""
                )}</td>

                <td>${esc(
                  tyreItem?.brand +
                    " - " +
                    tyreItem?.size
                )}</td>

                <td>${Number(
                  item.qty || 0
                )}</td>

                <td>${money(
                  item.rate
                )}</td>

                <td>${money(
                  item.amount
                )}</td>

                <td>${esc(
                  wh?.name || ""
                )}</td>

                <td>
                  <span class="badge green">
                    Posted
                  </span>
                </td>

              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Purchase Register",
        `
          <button
            class="btn primary"
            onclick="openPurchase()"
          >
            + New Purchase
          </button>
        `
      )}

      ${table(
        [
          "Date",
          "Invoice",
          "Supplier",
          "Tyre",
          "Qty",
          "Rate",
          "Amount",
          "Warehouse",
          "Status"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   WAREHOUSE TRANSFER
========================================================= */

function transferBlockName(locId) {
  const l = getLocation(locId);
  return l ? (l.name || l.rack || l.id) : (locId || "");
}


pages.transfers =
  function () {

    const rows =
      db.transfers
        .slice()
        .reverse()
        .map(
          function (item) {

            const t = tyre(item.tyreId) || {};
            const from = warehouse(item.fromWarehouseId);
            const to = warehouse(item.toWarehouseId);

            return `
              <tr>
                <td>${esc(item.date)}</td>
                <td>${esc(item.id)}</td>
                <td>${esc([t.size, t.pattern].filter(Boolean).join(" ") || item.tyreId)}</td>
                <td>${esc(t.tyreType)}</td>
                <td>${esc(t.category)}</td>
                <td>${esc(t.brand)}</td>
                <td>${esc(item.condition || t.condition)}</td>
                <td>${esc(t.repairing)}</td>
                <td>${esc(t.grade)}</td>
                <td><b>${Number(item.qty || 0)}</b></td>
                <td>${esc((from?.name || item.fromWarehouseId) + " → " + (to?.name || item.toWarehouseId))}</td>
                <td>${esc(transferBlockName(item.fromLocationId) + " → " + transferBlockName(item.toLocationId))}</td>
                <td>${tyrePicCell(t.pic)}</td>
                <td><span class="badge blue-badge">Completed</span></td>
              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Warehouse Transfers",
        `
          <button
            class="btn primary"
            onclick="openTransfer()"
          >
            + New Transfer
          </button>
        `
      )}

      ${table(
        [
          "Date",
          "Transfer ID",
          "Item",
          "Type",
          "Category",
          "Make / Brand / Country",
          "Condition",
          "Repairing",
          "Grade",
          "Stock (Qty)",
          "Location (From → To)",
          "Block No. (From → To)",
          "Pic",
          "Status"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   SALES
========================================================= */

function openSale() {

  if (!db.customers.length) {
    toast(
      "Please add customer first."
    );
    return;
  }

  if (!db.tyres.length) {
    toast(
      "Please add tyre first."
    );
    return;
  }

  if (!db.warehouses.length) {
    toast(
      "Please add warehouse first."
    );
    return;
  }

  const fields = [

    {
      key: "invoice",
      label: "Invoice No.",
      required: false
    },

    {
      key: "customerId",
      label: "Customer",
      type: "select",
      options:
        db.customers.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                item.name
            };
          }
        )
    },

    {
      key: "tyreId",
      label: "Tyre",
      type: "select",
      options:
        db.tyres.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                item.brand +
                " - " +
                item.size
            };
          }
        )
    },

    {
      key: "qty",
      label: "Quantity",
      type: "number"
    },

    {
      key: "rateType",
      label: "Rate Type",
      type: "select",
      options: [
        "A",
        "B",
        "C",
        "Custom"
      ]
    },

    {
      key: "rate",
      label: "Unit Rate",
      type: "number"
    },

    {
      key: "warehouseId",
      label: "Warehouse",
      type: "select",
      options:
        db.warehouses.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                item.name
            };
          }
        )
    },

    {
      key: "locationId",
      label: "Location",
      type: "select",
      options:
        db.locations.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                (
                  warehouse(
                    item.warehouseId
                  )?.name ||
                  item.warehouseId
                ) +
                " / " +
                (
                  item.name ||
                  [
                    item.rack,
                    item.row,
                    item.bay,
                    item.bin
                  ]
                    .filter(Boolean)
                    .join("/")
                )
            };
          }
        )
    },

    {
      key: "condition",
      label: "Condition",
      type: "select",
      options: [
        "New",
        "Used",
        "Retread",
        "Damaged"
      ]
    }

  ];

  modal(
    "New Sale",

    formFields(
      fields,
      {
        qty: 1,
        rateType:
          "A",
        condition:
          "New",
        rate:
          db.tyres[0]
            ?.aRate || 0
      }
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveSaleFromApp()"
        >
          Post Sale
        </button>

      </div>
    `
  );

  const wh = document.getElementById("f_warehouseId");
  const loc = document.getElementById("f_locationId");
  const all = Array.from(loc.options);
  const filter = function () {
    loc.replaceChildren.apply(loc, all.filter(function (o) {
      const l = getLocation(o.value);
      return l && String(l.warehouseId) === String(wh.value);
    }));
  };
  /* jis block mein is tyre ka stock hai, wahi pehle se chuno */
  const tyreSel = document.getElementById("f_tyreId");
  const pick = function () {
    filter();
    const has = Array.from(loc.options).find(function (o) {
      return stockAt(tyreSel.value, wh.value, o.value) > 0;
    });
    if (loc.options.length) loc.value = (has || loc.options[0]).value;
  };
  wh.onchange = pick;
  tyreSel.onchange = pick;
  pick();
}


async function saveSaleFromApp() {

  const data =
    getForm([
      { key: "invoice" },
      { key: "customerId" },
      { key: "tyreId" },
      { key: "qty" },
      { key: "rateType" },
      { key: "rate" },
      { key: "warehouseId" },
      { key: "locationId" },
      { key: "condition" }
    ]);

  data.qty =
    Number(
      data.qty || 0
    );

  data.rate =
    Number(
      data.rate || 0
    );

  if (data.qty <= 0) {
    toast(
      "Quantity must be greater than zero."
    );
    return;
  }

  if (!data.locationId) {
    toast("Is godown mein koi block nahi hai. Pehle Locations banayein.");
    return;
  }

  try {

    const customer =
      db.customers.find(
        function (item) {
          return (
            String(
              item.id
            ) ===
            String(
              data.customerId
            )
          );
        }
      );

    await apiWrite(
      "sale",
      {
        "Customer ID":
          data.customerId,

        "Customer Name":
          customer?.name ||
          "",

        "Invoice No":
          data.invoice,

        "Tyre ID":
          data.tyreId,

        Qty:
          data.qty,

        "Rate Type":
          data.rateType,

        "Unit Rate":
          data.rate,

        "Warehouse ID":
          data.warehouseId,

        "Location ID":
          data.locationId,

        Condition:
          data.condition,

        User:
          "Admin"
      }
    );

    await loadBackendData();

    closeModal();
    render();

    toast(
      "Sale posted successfully. Stock OUT created."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.sales =
  function () {

    const rows =
      db.sales
        .slice()
        .reverse()
        .map(
          function (
            item
          ) {

            const tyreItem =
              tyre(
                item.tyreId
              );

            const customer =
              db.customers.find(
                function (
                  customerItem
                ) {
                  return (
                    String(
                      customerItem.id
                    ) ===
                    String(
                      item.customerId
                    )
                  );
                }
              );

            const wh =
              warehouse(
                item.warehouseId
              );

            return `
              <tr>

                <td>${esc(
                  item.date
                )}</td>

                <td>${esc(
                  item.invoice
                )}</td>

                <td>${esc(
                  customer?.name ||
                  item.customerName ||
                  ""
                )}</td>

                <td>${esc(
                  tyreItem?.brand +
                    " - " +
                    tyreItem?.size
                )}</td>

                <td>${Number(
                  item.qty || 0
                )}</td>

                <td>${esc(
                  item.rateType
                )}</td>

                <td>${money(
                  item.rate
                )}</td>

                <td>${money(
                  item.amount
                )}</td>

                <td>${esc(
                  wh?.name ||
                  ""
                )}</td>

              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Sales Register",
        `
          <button
            class="btn primary"
            onclick="openSale()"
          >
            + New Sale
          </button>
        `
      )}

      ${table(
        [
          "Date",
          "Invoice",
          "Customer",
          "Tyre",
          "Qty",
          "Rate Type",
          "Unit Rate",
          "Amount",
          "Warehouse"
        ],
        rows
      )}

    `;
  };
  /* =========================================================
   LIVE INVENTORY
========================================================= */

pages.inventory =
  function () {

    const rows =
      db.inventory
        .filter(
          function (stock) {
            return (
              Number(
                stock.qty || 0
              ) !== 0
            );
          }
        )
        .map(
          function (stock) {

            const item =
              tyre(
                stock.tyreId
              );

            const wh =
              warehouse(
                stock.warehouseId
              );

            const loc =
              getLocation(
                stock.locationId
              );

            const quantity =
              Number(
                stock.qty || 0
              );

            const reorder =
              Number(
                item?.reorder ||
                  0
              );

            const isLow =
              quantity <=
              reorder;

            const locationText =
              loc
                ? (
                    loc.name ||
                    [
                      loc.rack,
                      loc.row,
                      loc.bay,
                      loc.bin
                    ]
                      .filter(Boolean)
                      .join("/")
                  )
                : "";

            return `
              <tr>

                <td>
                  ${esc(
                    item?.id ||
                    stock.tyreId
                  )}
                </td>

                <td>
                  ${esc(
                    item?.brand ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    item?.pattern ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    item?.size ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    stock.condition ||
                    item?.condition ||
                    "New"
                  )}
                </td>

                <td>
                  ${esc(
                    wh?.name ||
                    stock.warehouseId
                  )}
                </td>

                <td>
                  ${esc(
                    locationText
                  )}
                </td>

                <td>
                  <b>
                    ${quantity}
                  </b>
                </td>

                <td>
                  ${
                    isLow
                      ? `
                        <span class="badge red">
                          REORDER
                        </span>
                      `
                      : `
                        <span class="badge green">
                          OK
                        </span>
                      `
                  }
                </td>

              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Live Inventory",
        `
          <button
            class="btn primary"
            onclick="refreshInventory().then(render)"
          >
            ↻ Refresh Stock
          </button>
        `
      )}

      <div class="toolbar">

        <input
          id="inventorySearch"
          type="text"
          placeholder="Search tyre / brand / size / warehouse..."
          oninput="filterTable(
            'inventorySearch',
            'inventoryTable'
          )"
        >

      </div>

      <div
        id="inventoryTable"
      >

        ${table(
          [
            "Tyre ID",
            "Brand",
            "Pattern",
            "Size",
            "Condition",
            "Warehouse",
            "Block / Location",
        "Qty",
            "Status"
          ],
          rows
        )}

      </div>

    `;
  };


/* =========================================================
   RATES
========================================================= */

function openRate(
  id = ""
) {

  if (!db.tyres.length) {
    toast(
      "Please add tyre first."
    );
    return;
  }

  const existing =
    db.tyres.find(
      function (item) {
        return (
          String(
            item.id
          ) ===
          String(id)
        );
      }
    ) || {};

  const fields = [

    {
      key: "tyreId",
      label: "Tyre",
      type: "select",
      options:
        db.tyres.map(
          function (item) {
            return {
              value:
                item.id,
              label:
                item.brand +
                " - " +
                item.size
            };
          }
        )
    },

    {
      key: "aRate",
      label: "A Rate",
      type: "number"
    },

    {
      key: "bRate",
      label: "B Rate",
      type: "number"
    },

    {
      key: "cRate",
      label: "C Rate",
      type: "number"
    }

  ];

  modal(
    "Update A / B / C Rates",

    formFields(
      fields,
      {
        tyreId:
          existing.id ||
          db.tyres[0]?.id ||
          "",

        aRate:
          existing.aRate ||
          0,

        bRate:
          existing.bRate ||
          0,

        cRate:
          existing.cRate ||
          0
      }
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveRateFromApp()"
        >
          Save Rates
        </button>

      </div>
    `
  );
}


async function saveRateFromApp() {

  const data =
    getForm([
      { key: "tyreId" },
      { key: "aRate" },
      { key: "bRate" },
      { key: "cRate" }
    ]);

  const item =
    tyre(
      data.tyreId
    );

  if (!item) {
    toast(
      "Tyre not found."
    );
    return;
  }

  try {

    await apiWrite(
      "saveRate",
      {
        "Tyre ID":
          data.tyreId,

        "A Rate":
          Number(
            data.aRate ||
              0
          ),

        "B Rate":
          Number(
            data.bRate ||
              0
          ),

        "C Rate":
          Number(
            data.cRate ||
              0
          ),

        "Effective From":
          new Date()
            .toISOString()
            .slice(0, 10),

        User:
          "Admin"
      }
    );

    await refreshTyres();

    closeModal();
    render();

    toast(
      "A / B / C rates updated successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.rates =
  function () {

    const rows =
      db.tyres.map(
        function (
          item
        ) {

          return `
            <tr>

              <td>
                ${esc(
                  item.id
                )}
              </td>

              <td>
                ${esc(
                  item.brand
                )}
              </td>

              <td>
                ${esc(
                  item.pattern
                )}
              </td>

              <td>
                ${esc(
                  item.size
                )}
              </td>

              <td>
                ${money(
                  item.aRate
                )}
              </td>

              <td>
                ${money(
                  item.bRate
                )}
              </td>

              <td>
                ${money(
                  item.cRate
                )}
              </td>

              <td>
                <span class="badge green">
                  Active
                </span>
              </td>

            </tr>
          `;
        }
      );

    return `

      ${pageHead(
        "A / B / C Rate List",
        `
          <button
            class="btn primary"
            onclick="openRate()"
          >
            + Update Rate
          </button>
        `
      )}

      ${table(
        [
          "Tyre ID",
          "Brand",
          "Pattern",
          "Size",
          "A Rate",
          "B Rate",
          "C Rate",
          "Status"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   VEHICLE MASTER
========================================================= */

function openVehicle() {

  const fields = [

    {
      key: "make",
      label: "Make"
    },

    {
      key: "model",
      label: "Model"
    },

    {
      key: "variant",
      label: "Variant",
      required: false
    },

    {
      key: "yearFrom",
      label: "Year From",
      required: false
    },

    {
      key: "yearTo",
      label: "Year To",
      required: false
    },

    {
      key: "segment",
      label: "Vehicle Type"
    },

    {
      key: "frontSize",
      label: "Original Front Size"
    },

    {
      key: "rearSize",
      label: "Original Rear Size"
    },

    {
      key: "notes",
      label: "Notes",
      required: false,
      full: true
    }

  ];

  modal(
    "Add Vehicle",

    formFields(
      fields
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveVehicleFromApp()"
        >
          Save Vehicle
        </button>

      </div>
    `
  );
}


async function saveVehicleFromApp() {

  const data =
    getForm([
      { key: "make" },
      { key: "model" },
      { key: "variant" },
      { key: "yearFrom" },
      { key: "yearTo" },
      { key: "segment" },
      { key: "frontSize" },
      { key: "rearSize" },
      { key: "notes" }
    ]);

  if (!data.make) {
    toast(
      "Vehicle make is required."
    );
    return;
  }

  if (!data.model) {
    toast(
      "Vehicle model is required."
    );
    return;
  }

  try {

    await apiWrite(
      "saveVehicle",
      {
        Make:
          data.make,

        Model:
          data.model,

        Variant:
          data.variant,

        "Year From":
          data.yearFrom,

        "Year To":
          data.yearTo,

        "Vehicle Type":
          data.segment,

        "Original Front Size":
          data.frontSize,

        "Original Rear Size":
          data.rearSize,

        Notes:
          data.notes,

        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "vehicles"
        }
      );

    db.vehicles =
      (
        result.data ||
        []
      ).map(
        mapVehicleFromApi
      );

    saveDB();
    closeModal();
    render();

    toast(
      "Vehicle saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.fitment =
  function () {

    const fitmentRows =
      db.fitments.map(
        function (
          fitment
        ) {

          const vehicle =
            db.vehicles.find(
              function (
                item
              ) {
                return (
                  String(
                    item.id
                  ) ===
                  String(
                    fitment.vehicleId
                  )
                );
              }
            );

          return `
            <tr>

              <td>
                ${esc(
                  vehicle
                    ? vehicle.make +
                      " " +
                      vehicle.model +
                      (
                        vehicle.variant
                          ? " " +
                            vehicle.variant
                          : ""
                      )
                    : ""
                )}
              </td>

              <td>
                ${esc(
                  fitment.tyreSize
                )}
              </td>

              <td>
                ${esc(
                  fitment.alternative
                )}
              </td>

              <td>
                ${esc(
                  fitment.reason
                )}
              </td>

              <td>
                ${esc(
                  fitment.frontRear ||
                  "Both"
                )}
              </td>

            </tr>
          `;
        }
      );


    const vehicleRows =
      db.vehicles.map(
        function (
          vehicle
        ) {

          return `
            <tr>

              <td>
                ${esc(
                  vehicle.id
                )}
              </td>

              <td>
                ${esc(
                  vehicle.make
                )}
              </td>

              <td>
                ${esc(
                  vehicle.model
                )}
              </td>

              <td>
                ${esc(
                  vehicle.variant ||
                  ""
                )}
              </td>

              <td>
                ${esc(
                  vehicle.year ||
                  vehicle.yearFrom ||
                  ""
                )}
              </td>

              <td>
                ${esc(
                  vehicle.segment
                )}
              </td>

              <td>
                ${esc(
                  vehicle.frontSize
                )}
              </td>

              <td>
                ${esc(
                  vehicle.rearSize
                )}
              </td>

            </tr>
          `;
        }
      );


    return `

      ${pageHead(
        "Vehicle & Tyre Fitment",
        `
          <button
            class="btn primary"
            onclick="openFitment()"
          >
            + Add Fitment
          </button>
        `
      )}

      ${table(
        [
          "Vehicle",
          "Original Size",
          "Alternative Size",
          "Why / Notes",
          "Front / Rear"
        ],
        fitmentRows
      )}

      <div
        style="margin-top:20px"
      >

        ${pageHead(
          "Vehicle Master",
          `
            <button
              class="btn light"
              onclick="openVehicle()"
            >
              + Add Vehicle
            </button>
          `
        )}

        ${table(
          [
            "ID",
            "Make",
            "Model",
            "Variant",
            "Year",
            "Type",
            "Front",
            "Rear"
          ],
          vehicleRows
        )}

      </div>

    `;
  };


async function openFitment() {

  if (!db.vehicles.length) {
    toast(
      "Please add vehicle first."
    );
    return;
  }

  const fields = [

    {
      key: "vehicleId",
      label: "Vehicle",
      type: "select",
      options:
        db.vehicles.map(
          function (
            item
          ) {
            return {
              value:
                item.id,
              label:
                item.make +
                " " +
                item.model +
                (
                  item.variant
                    ? " " +
                      item.variant
                    : ""
                )
            };
          }
        )
    },

    {
      key: "tyreSize",
      label: "Original Tyre Size"
    },

    {
      key: "alternative",
      label: "Alternative Tyre Size"
    },

    {
      key: "fitmentType",
      label: "Fitment Type",
      type: "select",
      options: [
        "Original",
        "Alternative"
      ]
    },

    {
      key: "frontRear",
      label: "Front / Rear",
      type: "select",
      options: [
        "Front",
        "Rear",
        "Both"
      ]
    },

    {
      key: "reason",
      label: "Why Alternative",
      required: false,
      full: true
    },

    {
      key: "load",
      label: "Load Index",
      required: false
    },

    {
      key: "speed",
      label: "Speed Rating",
      required: false
    },

    {
      key: "notes",
      label: "Notes",
      required: false,
      full: true
    }

  ];

  modal(
    "Add Vehicle Fitment",

    formFields(
      fields,
      {
        fitmentType:
          "Alternative",
        frontRear:
          "Both"
      }
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveFitmentFromApp()"
        >
          Save Fitment
        </button>

      </div>
    `
  );
}


async function saveFitmentFromApp() {

  const data =
    getForm([
      { key: "vehicleId" },
      { key: "tyreSize" },
      { key: "alternative" },
      { key: "fitmentType" },
      { key: "frontRear" },
      { key: "reason" },
      { key: "load" },
      { key: "speed" },
      { key: "notes" }
    ]);

  if (!data.tyreSize) {
    toast(
      "Original tyre size is required."
    );
    return;
  }

  if (!data.alternative) {
    toast(
      "Alternative size is required."
    );
    return;
  }

  try {

    const vehicle =
      db.vehicles.find(
        function (
          item
        ) {
          return (
            String(
              item.id
            ) ===
            String(
              data.vehicleId
            )
          );
        }
      ) || {};

    await apiWrite(
      "saveFitment",
      {
        "Vehicle ID":
          data.vehicleId,

        Make:
          vehicle.make ||
          "",

        Model:
          vehicle.model ||
          "",

        Variant:
          vehicle.variant ||
          "",

        "Original Size":
          data.tyreSize,

        "Alternative Size":
          data.alternative,

        "Fitment Type":
          data.fitmentType,

        "Why Alternative":
          data.reason,

        "Front/Rear":
          data.frontRear,

        "Load Index":
          data.load,

        "Speed Rating":
          data.speed,

        Notes:
          data.notes,

        User:
          "Admin"
      }
    );

    const result =
      await apiGet(
        "getData",
        {
          module:
            "fitments"
        }
      );

    db.fitments =
      (
        result.data ||
        []
      ).map(
        mapFitmentFromApi
      );

    saveDB();
    closeModal();
    render();

    toast(
      "Vehicle fitment saved successfully."
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
};


/* =========================================================
   RECEIPT / PAYMENT
========================================================= */

function openMoney(
  type
) {

  const isReceipt =
    type ===
    "receipt";

  if (
    isReceipt &&
    !db.customers.length
  ) {
    toast(
      "Please add customer first."
    );
    return;
  }

  if (
    !isReceipt &&
    !db.suppliers.length
  ) {
    toast(
      "Please add supplier first."
    );
    return;
  }

  const fields =
    isReceipt
      ? [

          {
            key: "customerId",
            label: "Customer",
            type: "select",
            options:
              db.customers.map(
                function (
                  item
                ) {
                  return {
                    value:
                      item.id,
                    label:
                      item.name
                  };
                }
              )
          },

          {
            key: "invoice",
            label: "Invoice No.",
            required: false
          },

          {
            key: "mode",
            label: "Payment Mode",
            type: "select",
            options: [
              "Cash",
              "Bank",
              "UPI",
              "Cheque",
              "Other"
            ]
          },

          {
            key: "amount",
            label: "Amount",
            type: "number"
          },

          {
            key: "reference",
            label: "Reference",
            required: false
          },

          {
            key: "remarks",
            label: "Remarks",
            required: false,
            full: true
          }

        ]
      : [

          {
            key: "supplierId",
            label: "Supplier",
            type: "select",
            options:
              db.suppliers.map(
                function (
                  item
                ) {
                  return {
                    value:
                      item.id,
                    label:
                      item.name
                  };
                }
              )
          },

          {
            key: "invoice",
            label: "Invoice No.",
            required: false
          },

          {
            key: "mode",
            label: "Payment Mode",
            type: "select",
            options: [
              "Cash",
              "Bank",
              "UPI",
              "Cheque",
              "Other"
            ]
          },

          {
            key: "amount",
            label: "Amount",
            type: "number"
          },

          {
            key: "reference",
            label: "Reference",
            required: false
          },

          {
            key: "remarks",
            label: "Remarks",
            required: false,
            full: true
          }

        ];


  modal(
    isReceipt
      ? "New Receipt"
      : "New Supplier Payment",

    formFields(
      fields
    ) +

    `
      <div class="form-actions">

        <button
          class="btn light"
          onclick="closeModal()"
        >
          Cancel
        </button>

        <button
          class="btn primary"
          onclick="saveMoneyFromApp('${isReceipt
            ? "receipt"
            : "payment"}')"
        >
          Save
        </button>

      </div>
    `
  );
}


async function saveMoneyFromApp(
  type
) {

  const isReceipt =
    type ===
    "receipt";


  const data =
    isReceipt
      ? getForm([
          {
            key:
              "customerId"
          },
          {
            key:
              "invoice"
          },
          {
            key:
              "mode"
          },
          {
            key:
              "amount"
          },
          {
            key:
              "reference"
          },
          {
            key:
              "remarks"
          }
        ])
      : getForm([
          {
            key:
              "supplierId"
          },
          {
            key:
              "invoice"
          },
          {
            key:
              "mode"
          },
          {
            key:
              "amount"
          },
          {
            key:
              "reference"
          },
          {
            key:
              "remarks"
          }
        ]);


  data.amount =
    Number(
      data.amount ||
        0
    );


  if (
    data.amount <= 0
  ) {
    toast(
      "Amount must be greater than zero."
    );
    return;
  }


  try {

    if (isReceipt) {

      const customer =
        db.customers.find(
          function (
            item
          ) {
            return (
              String(
                item.id
              ) ===
              String(
                data.customerId
              )
            );
          }
        );

      await apiWrite(
        "receipt",
        {
          "Customer ID":
            data.customerId,

          "Customer Name":
            customer?.name ||
            "",

          "Invoice No":
            data.invoice,

          "Payment Mode":
            data.mode,

          "Amount Received":
            data.amount,

          Reference:
            data.reference,

          Remarks:
            data.remarks,

          User:
            "Admin"
        }
      );

    } else {

      const supplier =
        db.suppliers.find(
          function (
            item
          ) {
            return (
              String(
                item.id
              ) ===
              String(
                data.supplierId
              )
            );
          }
        );

      await apiWrite(
        "payment",
        {
          "Supplier ID":
            data.supplierId,

          "Supplier Name":
            supplier?.name ||
            "",

          "Invoice No":
            data.invoice,

          "Payment Mode":
            data.mode,

          "Amount Paid":
            data.amount,

          Reference:
            data.reference,

          Remarks:
            data.remarks,

          User:
            "Admin"
        }
      );
    }


    const moduleName =
      isReceipt
        ? "receipts"
        : "payments";


    const result =
      await apiGet(
        "getData",
        {
          module:
            moduleName
        }
      );


    if (isReceipt) {

      db.receipts =
        (
          result.data ||
          []
        ).map(
          mapReceiptFromApi
        );

    } else {

      db.payments =
        (
          result.data ||
          []
        ).map(
          mapPaymentFromApi
        );

    }


    saveDB();
    closeModal();
    render();


    toast(
      isReceipt
        ? "Receipt saved successfully."
        : "Supplier payment saved successfully."
    );


  } catch (error) {

    console.error(
      error
    );

    toast(
      error.message
    );
  }
}


pages.receipts =
  function () {

    const rows =
      db.receipts
        .slice()
        .reverse()
        .map(
          function (
            item
          ) {

            const customer =
              db.customers.find(
                function (
                  customerItem
                ) {
                  return (
                    String(
                      customerItem.id
                    ) ===
                    String(
                      item.customerId
                    )
                  );
                }
              );

            return `
              <tr>

                <td>${esc(
                  item.date
                )}</td>

                <td>${esc(
                  item.id
                )}</td>

                <td>${esc(
                  customer?.name ||
                  item.customerName ||
                  ""
                )}</td>

                <td>${esc(
                  item.invoice
                )}</td>

                <td>${esc(
                  item.mode
                )}</td>

                <td>${money(
                  item.amount
                )}</td>

                <td>${esc(
                  item.reference
                )}</td>

              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Receipts",
        `
          <button
            class="btn primary"
            onclick="openMoney('receipt')"
          >
            + New Receipt
          </button>
        `
      )}

      ${table(
        [
          "Date",
          "Receipt ID",
          "Customer",
          "Invoice",
          "Mode",
          "Amount",
          "Reference"
        ],
        rows
      )}

    `;
  };


pages.payments =
  function () {

    const rows =
      db.payments
        .slice()
        .reverse()
        .map(
          function (
            item
          ) {

            const supplier =
              db.suppliers.find(
                function (
                  supplierItem
                ) {
                  return (
                    String(
                      supplierItem.id
                    ) ===
                    String(
                      item.supplierId
                    )
                  );
                }
              );

            return `
              <tr>

                <td>${esc(
                  item.date
                )}</td>

                <td>${esc(
                  item.id
                )}</td>

                <td>${esc(
                  supplier?.name ||
                  item.supplierName ||
                  ""
                )}</td>

                <td>${esc(
                  item.invoice
                )}</td>

                <td>${esc(
                  item.mode
                )}</td>

                <td>${money(
                  item.amount
                )}</td>

                <td>${esc(
                  item.reference
                )}</td>

              </tr>
            `;
          }
        );

    return `

      ${pageHead(
        "Supplier Payments",
        `
          <button
            class="btn primary"
            onclick="openMoney('payment')"
          >
            + New Payment
          </button>
        `
      )}

      ${table(
        [
          "Date",
          "Payment ID",
          "Supplier",
          "Invoice",
          "Mode",
          "Amount",
          "Reference"
        ],
        rows
      )}

    `;
  };


/* =========================================================
   REPORTS
========================================================= */

pages.reports =
  function () {

    const inventoryValue =
      db.inventory.reduce(
        function (
          total,
          stock
        ) {

          const item =
            tyre(
              stock.tyreId
            );

          return (
            total +
            Number(
              stock.qty ||
                0
            ) *
              Number(
                item?.purchaseRate ||
                  0
              )
          );
        },
        0
      );


    const purchaseValue =
      db.purchases.reduce(
        function (
          total,
          purchase
        ) {

          return (
            total +
            Number(
              purchase.amount ||
                Number(
                  purchase.qty ||
                    0
                ) *
                  Number(
                    purchase.rate ||
                      0
                  )
            )
          );
        },
        0
      );


    const salesValue =
      db.sales.reduce(
        function (
          total,
          sale
        ) {

          return (
            total +
            Number(
              sale.amount ||
                Number(
                  sale.qty ||
                    0
                ) *
                  Number(
                    sale.rate ||
                      0
                  )
            )
          );
        },
        0
      );


    const totalReceipts =
      sum(
        db.receipts,
        "amount"
      );


    const totalPayments =
      sum(
        db.payments,
        "amount"
      );


    const rows =
      db.transactions
        .slice()
        .reverse()
        .slice(
          0,
          100
        )
        .map(
          function (
            item
          ) {

            const tyreItem =
              tyre(
                item[
                  "Tyre ID"
                ] ||
                item.tyreId
              );

            return `
              <tr>

                <td>
                  ${esc(
                    item[
                      "Transaction Date"
                    ] ||
                    item.date ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    item[
                      "Transaction Type"
                    ] ||
                    item.type ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    item[
                      "Reference ID"
                    ] ||
                    item.referenceId ||
                    ""
                  )}
                </td>

                <td>
                  ${esc(
                    tyreItem?.size ||
                    ""
                  )}
                </td>

                <td>
                  ${
                    Number(
                      item[
                        "Qty In"
                      ] ||
                      0
                    ) ||
                    Number(
                      item.qty ||
                        0
                    )
                  }
                </td>

                <td>
                  ${money(
                    item.Amount ||
                    0
                  )}
                </td>

              </tr>
            `;
          }
        );


    return `

      ${pageHead(
        "Reports",
        `
          <button
            class="btn light"
            onclick="startBackendSync()"
          >
            ↻ Refresh Reports
          </button>
        `
      )}


      <div class="cards">

        <div class="card">
          <b>
            Inventory Value
          </b>

          <div class="metric">
            ${money(
              inventoryValue
            )}
          </div>
        </div>


        <div class="card">
          <b>
            Purchase Value
          </b>

          <div class="metric">
            ${money(
              purchaseValue
            )}
          </div>
        </div>


        <div class="card">
          <b>
            Sales Value
          </b>

          <div class="metric">
            ${money(
              salesValue
            )}
          </div>
        </div>


        <div class="card">
          <b>
            Receipts
          </b>

          <div class="metric">
            ${money(
              totalReceipts
            )}
          </div>
        </div>


        <div class="card">
          <b>
            Supplier Payments
          </b>

          <div class="metric">
            ${money(
              totalPayments
            )}
          </div>
        </div>

      </div>


      <div
        style="margin-top:20px"
      >

        ${table(
          [
            "Date",
            "Type",
            "Reference",
            "Tyre",
            "Qty",
            "Amount"
          ],
          rows
        )}

      </div>

    `;
  };


/* =========================================================
   TYRE TALLY (container / vehicle tyre counting)
========================================================= */

pages.tally =
  function () {
    return '<div class="card" style="padding:0;overflow:hidden">' +
      '<iframe src="tyre-tally.html" title="Tyre Tally" ' +
      'style="width:100%;height:calc(100vh - 130px);min-height:600px;border:0;display:block"></iframe>' +
      '</div>';
  };


/* =========================================================
   QUOTATION MANAGER
========================================================= */

pages.quotation =
  function () {
    return '<div class="card" style="padding:0;overflow:hidden">' +
      '<iframe src="tyre-quotation.html" title="Quotation Manager" ' +
      'style="width:100%;height:calc(100vh - 130px);min-height:600px;border:0;display:block"></iframe>' +
      '</div>';
  };


/* =========================================================
   USERS
========================================================= */

pages.users =
  function () {

    const rows =
      db.users.map(
        function (
          user
        ) {

          return `
            <tr>

              <td>
                ${esc(
                  user.id
                )}
              </td>

              <td>
                ${esc(
                  user.name
                )}
              </td>

              <td>
                ${esc(
                  user.username
                )}
              </td>

              <td>
                ${esc(
                  user.role
                )}
              </td>

              <td>
                <span class="badge green">
                  ${esc(
                    user.status
                  )}
                </span>
              </td>

            </tr>
          `;
        }
      );


    return `

      ${pageHead(
        "Users & Roles"
      )}

      ${table(
        [
          "ID",
          "Name",
          "Username",
          "Role",
          "Status"
        ],
        rows
      )}

      <div
        class="card"
        style="margin-top:20px"
      >
        <p class="muted">
          User management is currently
          controlled from the backend
          Users sheet. Password management
          should be handled separately
          before production deployment.
        </p>
      </div>

    `;
  };


/* =========================================================
   START APPLICATION
========================================================= */

function startApplication() {

  const loginForm =
    document.getElementById(
      "loginForm"
    );

  const loginScreen =
    document.getElementById(
      "loginScreen"
    );

  const application =
    document.getElementById(
      "app"
    );

  const loginError =
    document.getElementById(
      "lgErr"
    );


  if (!loginForm) {

    console.error(
      "loginForm was not found."
    );

    return;
  }


  loginForm.addEventListener(
    "submit",
    async function (
      event
    ) {

      event.preventDefault();


      const username =
        document
          .getElementById(
            "loginUser"
          )
          .value
          .trim();


      const password =
        document.getElementById(
          "loginPass"
        ).value;


      if (
        username !==
          "admin" ||
        password !==
          "admin123"
      ) {

        if (loginError) {
          loginError.textContent =
            "Invalid username or password.";
        }

        return;
      }


      if (loginError) {
        loginError.textContent =
          "";
      }


      if (loginScreen) {
        loginScreen.classList.add(
          "hidden"
        );
      }


      if (application) {
        application.classList.remove(
          "hidden"
        );
      }


      toast(
        "Login successful. Loading database..."
      );


      await startBackendSync();


      render();


      toast(
        "Application ready."
      );

    }
  );


  const nav =
    document.getElementById(
      "nav"
    );


  if (nav) {

    nav.addEventListener(
      "click",
      function (
        event
      ) {

        const button =
          event.target.closest(
            "button[data-page]"
          );


        if (!button) {
          return;
        }


        currentPage =
          button.dataset.page;


        render();

      }
    );
  }


  const logoutButton =
    document.getElementById(
      "logout"
    );


  if (logoutButton) {

    logoutButton.onclick =
      function () {

        if (application) {
          application.classList.add(
            "hidden"
          );
        }

        if (loginScreen) {
          loginScreen.classList.remove(
            "hidden"
          );
        }

        if (loginError) {
          loginError.textContent =
            "";
        }

      };
  }


  const resetDemo =
    document.getElementById(
      "resetDemo"
    );


  if (resetDemo) {

    resetDemo.onclick =
      function () {

        const confirmed =
          confirm(
            "Reset local demo data?"
          );


        if (!confirmed) {
          return;
        }


        db =
          JSON.parse(
            JSON.stringify(
              DEMO
            )
          );


        saveDB();
        render();


        toast(
          "Local demo data reset."
        );

      };
  }


  const modalElement =
    document.getElementById(
      "modal"
    );


  if (modalElement) {

    modalElement.addEventListener(
      "click",
      function (
        event
      ) {

        if (
          event.target.id ===
          "modal"
        ) {
          closeModal();
        }

      }
    );
  }


  /*
   * Do not automatically open the
   * application. Login remains required.
   */

}


/* =========================================================
   INITIALISE
========================================================= */

if (
  document.readyState ===
  "loading"
) {

  document.addEventListener(
    "DOMContentLoaded",
    startApplication
  );

} else {

  startApplication();

}


/* =========================================================
   BULK ENTRY (Vyapar-style multi-row grid)
   Tyre Master  |  Purchase (Stock IN)  |  Warehouse Transfer
   Loaded after app.js — overrides openPurchase / openTransfer
   and adds "Bulk Add Tyres" to the Tyre Master page.
========================================================= */
(function () {
  "use strict";

  const BG = (window.BG = { cfg: null, rows: [], saving: false, active: false });
  const MAX_ROWS = 500;
  const COND = ["New", "Used", "Retread", "Damaged"].map(function (x) {
    return { value: x, label: x };
  });

  /* ---------- helpers ---------- */
  function num(v) {
    const x = Number(String(v === undefined || v === null ? "" : v).replace(/[₹,\s]/g, ""));
    return isFinite(x) ? x : 0;
  }
  function el(id) {
    return document.getElementById(id);
  }
  function H(key) {
    const e = el("bh_" + key);
    return e ? e.value : "";
  }
  function locsOf(wh) {
    return db.locations.filter(function (l) {
      return String(l.warehouseId) === String(wh);
    });
  }
  function locLabel(l) {
    return l.name || [l.rack, l.row, l.bay, l.bin].filter(Boolean).join("/") || l.id;
  }
  function locOptions(wh) {
    const l = locsOf(wh);
    return l.length
      ? l.map(function (x) {
          return { value: x.id, label: locLabel(x) };
        })
      : [{ value: "", label: "— No location: Warehouses > Setup dabayein —" }];
  }
  function firstLoc(wh) {
    const l = locsOf(wh);
    return l.length ? l[0].id : "";
  }
  function whOptions() {
    return db.warehouses.map(function (w) {
      return { value: w.id, label: w.name };
    });
  }
  function tyreLabel(t) {
    return t.id + " | " + [t.brand, t.pattern, t.size].filter(Boolean).join(" ");
  }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
  }
  function resolveTyre(text, pool) {
    const t = String(text || "").trim();
    if (!t) return null;
    pool = pool || db.tyres;
    const low = norm(t);
    let m = pool.find(function (x) { return norm(tyreLabel(x)) === low; });
    if (m) return m;
    m = pool.find(function (x) { return norm(x.id) === low; });
    if (m) return m;
    const idPart = norm(t.split("|")[0]);
    m = pool.find(function (x) { return norm(x.id) === idPart; });
    if (m) return m;
    m = pool.find(function (x) {
      return norm([x.brand, x.pattern, x.size].filter(Boolean).join(" ")) === low;
    });
    return m || null;
  }
  function availQty(tyreId, wh, loc, cond) {
    return db.inventory
      .filter(function (x) {
        return (
          String(x.tyreId) === String(tyreId) &&
          String(x.warehouseId) === String(wh) &&
          String(x.locationId) === String(loc) &&
          norm(x.condition || "New") === norm(cond || "New")
        );
      })
      .reduce(function (s, x) { return s + Number(x.qty || 0); }, 0);
  }
  function optsFor(col, row) {
    const o = col.options(row).slice();
    const v = row[col.key];
    if (v !== "" && v !== undefined && v !== null && !o.some(function (x) { return String(x.value) === String(v); })) {
      o.push({ value: v, label: v });
    }
    return o;
  }

  /* ---------- rendering ---------- */
  function cellHtml(col, row, r) {
    const base = 'data-r="' + r + '" data-k="' + col.key + '"';
    const v = row[col.key] === undefined || row[col.key] === null ? "" : row[col.key];
    if (col.type === "calc") {
      return '<span class="bg-calc" id="bg_' + r + "_" + col.key + '">' + col.fmt(row) + "</span>";
    }
    if (col.type === "select") {
      const opts = optsFor(col, row);
      return (
        "<select " + base + ' data-sig="' + esc(opts.map(function (o) { return o.value; }).join("|")) +
        '" onchange="BG.input(this)">' +
        opts.map(function (o) {
          return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(v) ? " selected" : "") + ">" + esc(o.label) + "</option>";
        }).join("") +
        "</select>"
      );
    }
    if (col.type === "tyre") {
      return (
        "<input " + base + ' list="bgTyreList" autocomplete="off" value="' + esc(v) +
        '" placeholder="Tyre ID / brand / size..." onchange="BG.input(this)" oninput="BG.typing(this)" onkeydown="BG.key(event,this)">'
      );
    }
    const isNum = col.type === "number";
    return (
      "<input " + base + ' type="' + (isNum ? "number" : "text") + '"' + (isNum ? ' min="0" step="any"' : "") +
      ' value="' + esc(v) + '" placeholder="' + esc(col.ph || "") + '" oninput="BG.input(this)" onkeydown="BG.key(event,this)">'
    );
  }

  function statusHtml(row) {
    if (row._done) return '<span class="badge green">✓ Saved</span>';
    if (row._err) return '<span class="badge red" title="' + esc(row._err) + '">⚠ ' + esc(row._err) + "</span>";
    if (row._warn) return '<span class="badge yellow" title="' + esc(row._warn) + '">⚠ ' + esc(row._warn) + "</span>";
    return "";
  }

  function rowHtml(r) {
    const row = BG.rows[r];
    return (
      '<tr id="bgrow_' + r + '" class="' + (row._err ? "bad" : "") + '"><td class="bg-n">' + (r + 1) + "</td>" +
      BG.cfg.columns.map(function (c) {
        return '<td style="min-width:' + (c.w || 110) + 'px">' + cellHtml(c, row, r) + "</td>";
      }).join("") +
      '<td class="bg-st" id="bgst_' + r + '">' + statusHtml(row) + "</td>" +
      '<td class="bg-act"><button class="icon-btn" type="button" title="Duplicate row" onclick="BG.dup(' + r + ')">⧉</button> ' +
      '<button class="icon-btn del" type="button" title="Remove row" onclick="BG.del(' + r + ')">✕</button></td></tr>'
    );
  }

  function refreshRow(r) {
    const row = BG.rows[r];
    const tr = el("bgrow_" + r);
    if (!row || !tr) return;
    BG.cfg.columns.forEach(function (col) {
      if (col.type === "calc") {
        const s = el("bg_" + r + "_" + col.key);
        if (s) s.innerHTML = col.fmt(row);
        return;
      }
      const e = tr.querySelector('[data-k="' + col.key + '"]');
      if (!e) return;
      if (col.type === "select") {
        const opts = optsFor(col, row);
        const sig = opts.map(function (o) { return o.value; }).join("|");
        if (e.dataset.sig !== sig) {
          e.innerHTML = opts.map(function (o) {
            return '<option value="' + esc(o.value) + '">' + esc(o.label) + "</option>";
          }).join("");
          e.dataset.sig = sig;
        }
        e.value = row[col.key] === undefined ? "" : row[col.key];
      } else if (document.activeElement !== e) {
        e.value = row[col.key] === undefined || row[col.key] === null ? "" : row[col.key];
      }
    });
    tr.classList.toggle("bad", !!row._err);
    tr.classList.toggle("done", !!row._done);
    const st = el("bgst_" + r);
    if (st) st.innerHTML = statusHtml(row);
  }

  function updateTotals() {
    const t = el("bgTotals");
    if (t && BG.cfg) {
      t.innerHTML = BG.cfg.totals(BG.rows.filter(function (r) { return !BG.cfg.isEmpty(r); }));
    }
  }

  function renderBody() {
    const tb = el("bgBody");
    if (!tb) return;
    tb.innerHTML = BG.rows.map(function (_, i) { return rowHtml(i); }).join("");
    updateTotals();
  }

  function refreshList() {
    const dl = el("bgTyreList");
    if (!dl || !BG.cfg) return;
    const pool = BG.cfg.pool ? BG.cfg.pool() : db.tyres;
    dl.innerHTML = pool.map(function (t) {
      const note = BG.cfg.listNote ? ' label="' + esc(BG.cfg.listNote(t)) + '"' : "";
      return '<option value="' + esc(tyreLabel(t)) + '"' + note + "></option>";
    }).join("");
  }

  function addRows(n) {
    const tb = el("bgBody");
    for (let i = 0; i < n && BG.rows.length < MAX_ROWS; i++) {
      const prev = BG.rows[BG.rows.length - 1];
      BG.rows.push(BG.cfg.newRow(prev));
      tb.insertAdjacentHTML("beforeend", rowHtml(BG.rows.length - 1));
    }
    updateTotals();
  }

  function focusCell(r, k) {
    const e = document.querySelector('[data-r="' + r + '"][data-k="' + k + '"]');
    if (e) {
      e.focus();
      if (e.select) e.select();
    }
  }

  /* ---------- events ---------- */
  BG.typing = function (e) {
    const row = BG.rows[+e.dataset.r];
    if (!row) return;
    row[e.dataset.k] = e.value;
    row.tyreId = "";
    row._err = "";
  };

  BG.input = function (e) {
    const r = +e.dataset.r;
    const k = e.dataset.k;
    const row = BG.rows[r];
    if (!row) return;
    const col = BG.cfg.columns.find(function (c) { return c.key === k; });
    row[k] = e.value;
    if (col.type === "select" && e.value === "OTHER") {
      const nv = prompt("Naya " + col.label + " likhein:");
      row[k] = nv && nv.trim() ? nv.trim() : "";
    }
    row._err = "";
    row._warn = "";
    if (col.type === "tyre") {
      const t = resolveTyre(e.value, BG.cfg.pool ? BG.cfg.pool() : null);
      row.tyreId = t ? t.id : "";
      if (t) row[k] = tyreLabel(t);
      if (BG.cfg.onTyre) BG.cfg.onTyre(row, t);
    } else if (BG.cfg.onEdit) {
      BG.cfg.onEdit(row, k);
    }
    refreshRow(r);
    updateTotals();
  };

  BG.key = function (ev, e) {
    if (ev.key !== "Enter") return;
    const r = +e.dataset.r;
    const k = e.dataset.k;
    const col = BG.cfg.columns.find(function (c) { return c.key === k; });
    const go = function () {
      if (r === BG.rows.length - 1) addRows(1);
      focusCell(r + 1, k);
    };
    if (col && col.type === "tyre") {
      setTimeout(go, 0); // let the datalist selection commit first
    } else {
      ev.preventDefault();
      go();
    }
  };

  BG.add = function (n) {
    if (BG.saving) return;
    const start = BG.rows.length;
    addRows(n);
    const first = BG.cfg.columns[0].key;
    focusCell(start, first);
  };

  BG.del = function (r) {
    if (BG.saving) return;
    BG.rows.splice(r, 1);
    if (!BG.rows.length) BG.rows.push(BG.cfg.newRow(null));
    renderBody();
  };

  BG.dup = function (r) {
    if (BG.saving || BG.rows.length >= MAX_ROWS) return;
    const copy = Object.assign({}, BG.rows[r], { _err: "", _warn: "", _done: false, _tyreId: "", _known: null });
    BG.rows.splice(r + 1, 0, copy);
    renderBody();
  };

  BG.hdr = function (key) {
    if (BG.cfg.onHeader) BG.cfg.onHeader(key);
    refreshList();
    renderBody();
  };

  BG.togglePaste = function () {
    const p = el("bgPaste");
    if (p) p.classList.toggle("hidden");
  };

  function applyValue(row, col, val) {
    if (col.type === "tyre") {
      const t = resolveTyre(val, BG.cfg.pool ? BG.cfg.pool() : null);
      row[col.key] = t ? tyreLabel(t) : val;
      row.tyreId = t ? t.id : "";
      if (BG.cfg.onTyre) BG.cfg.onTyre(row, t);
      return;
    }
    if (col.type === "number") {
      row[col.key] = String(num(val));
    } else if (col.type === "select") {
      const opts = optsFor(col, row);
      const m = opts.find(function (o) {
        return norm(o.label) === norm(val) || norm(o.value) === norm(val);
      });
      if (!m) {
        if (col.free && String(val).trim()) row[col.key] = String(val).trim();
        return;
      }
      row[col.key] = m.value === "OTHER" ? "" : m.value;
    } else {
      row[col.key] = val;
    }
    if (BG.cfg.onEdit) BG.cfg.onEdit(row, col.key);
  }

  BG.applyPaste = function () {
    const ta = el("bgPasteTa");
    const text = (ta.value || "").replace(/\r/g, "").trim();
    if (!text) {
      toast("Pehle Excel se rows copy karke yahan paste karein.");
      return;
    }
    const lines = text.split("\n").filter(function (l) { return l.trim(); });
    const delim = lines[0].indexOf("\t") >= 0 ? "\t" : ",";
    const grid = lines.map(function (l) { return l.split(delim).map(function (x) { return x.trim(); }); });
    const cols = BG.cfg.columns.filter(function (c) { return c.type !== "calc"; });
    const labels = cols.map(function (c) { return norm(c.label); });
    const hit = grid[0].filter(function (x) { return labels.indexOf(norm(x)) >= 0; }).length;
    if (hit >= 2) grid.shift();

    BG.rows = BG.rows.filter(function (r) { return !BG.cfg.isEmpty(r); });
    let added = 0;
    grid.forEach(function (cells) {
      if (BG.rows.length >= MAX_ROWS) return;
      const row = BG.cfg.newRow(null);
      cols.forEach(function (c, i) {
        if (cells[i] === undefined || cells[i] === "") return;
        applyValue(row, c, cells[i]);
      });
      BG.rows.push(row);
      added++;
    });
    if (!BG.rows.length) BG.rows.push(BG.cfg.newRow(null));
    renderBody();
    ta.value = "";
    BG.togglePaste();
    toast(added + " rows add ho gayi. Check karke Save All dabayein.");
  };

  /* ---------- save ---------- */
  function setBusy(on) {
    document.querySelectorAll("#modal button, #modal input, #modal select, #modal textarea").forEach(function (b) {
      b.disabled = on;
    });
  }

  function progress(i, n, text) {
    const p = el("bgProg");
    if (!p) return;
    p.classList.remove("hidden");
    el("bgBar").style.width = Math.round((i / n) * 100) + "%";
    el("bgProgTxt").textContent = text || "Saving " + (i + 1) + " / " + n + " ...";
  }

  BG.save = async function () {
    if (BG.saving || !BG.active) return;
    const cfg = BG.cfg;

    const herr = cfg.validateHeader ? cfg.validateHeader() : "";
    if (herr) {
      toast(herr);
      return;
    }

    BG.rows.forEach(function (row) {
      if (!row.tyreId && row.tyreText) {
        const t = resolveTyre(row.tyreText, cfg.pool ? cfg.pool() : null);
        if (t) {
          row.tyreId = t.id;
          row.tyreText = tyreLabel(t);
          if (cfg.onTyre) cfg.onTyre(row, t);
        }
      }
    });

    const work = BG.rows.filter(function (r) { return !cfg.isEmpty(r) && !r._done; });
    if (!work.length) {
      toast("Kam se kam ek row bharein.");
      return;
    }

    const ctx = {};
    let bad = 0;
    let warn = 0;
    work.forEach(function (row) {
      row._err = cfg.validate(row, ctx) || "";
      row._warn = "";
      if (!row._err && cfg.warn) {
        row._warn = cfg.warn(row, ctx) || "";
        if (row._warn) warn++;
      }
      if (row._err) bad++;
    });
    BG.rows.forEach(function (_, i) { refreshRow(i); });

    if (bad) {
      toast(bad + " row(s) mein galti hai — laal rows theek karein.");
      const first = document.querySelector("#bgBody tr.bad");
      if (first) first.scrollIntoView({ block: "center" });
      return;
    }
    if (warn && !confirm(warn + " row(s) pehle se maujood ya repeat lag rahi hain. Phir bhi save karein?")) {
      return;
    }

    BG.saving = true;
    setBusy(true);
    let done = 0;
    let fails = 0;
    let streak = 0;
    let stopped = false;

    for (let i = 0; i < work.length; i++) {
      const row = work[i];
      progress(i, work.length);
      try {
        await cfg.save(row);
        row._done = true;
        row._err = "";
        done++;
        streak = 0;
      } catch (e) {
        row._err = (e && e.message) || "Save nahi hua";
        fails++;
        streak++;
        if (streak >= 3) {
          stopped = true;
          break;
        }
      }
    }

    progress(work.length, work.length, "Data refresh ho raha hai...");
    try {
      await cfg.after();
    } catch (e) {
      console.error(e);
    }

    BG.saving = false;
    setBusy(false);
    BG.rows = BG.rows.filter(function (r) { return !r._done; });
    const remaining = BG.rows.filter(function (r) { return !cfg.isEmpty(r); }).length;

    if (!remaining) {
      BG.active = false;
      window.closeModal();
      render();
      toast(done + " rows save ho gayi.");
    } else {
      if (!BG.rows.length) BG.rows.push(cfg.newRow(null));
      refreshList();
      renderBody();
      const p = el("bgProg");
      if (p) p.classList.add("hidden");
      toast(
        done + " save hui, " + remaining + " baaki." +
        (stopped ? " Lagatar errors aane par rok diya gaya — backend check karein." : " Laal rows ki galti theek karein.")
      );
    }
  };

  /* ---------- open ---------- */
  BG.open = function (cfg) {
    BG.cfg = cfg;
    BG.rows = [];
    BG.saving = false;
    BG.active = true;

    const hasTyreCol = cfg.columns.some(function (c) { return c.type === "tyre"; });
    const heads = cfg.columns.map(function (c) { return "<th>" + esc(c.label) + "</th>"; }).join("");

    modal(
      cfg.title,
      '<p class="bg-hint">' + cfg.hint + "</p>" +
      '<div class="bg-head">' + cfg.headerHtml() + "</div>" +
      (hasTyreCol ? '<datalist id="bgTyreList"></datalist>' : "") +
      '<div class="bg-toolbar">' +
        '<button class="btn primary" type="button" onclick="BG.add(1)">+ Add Row</button>' +
        '<button class="btn light" type="button" onclick="BG.add(10)">+ 10 Rows</button>' +
        '<button class="btn light" type="button" onclick="BG.togglePaste()">📋 Paste from Excel</button>' +
        '<span class="spacer"></span><span class="muted">Enter = next row · ⧉ duplicate · ✕ delete</span>' +
      "</div>" +
      '<div id="bgPaste" class="bg-paste hidden">' +
        '<p class="muted">Excel / Google Sheet se rows copy karke paste karein. Column order: <b>' +
        esc(cfg.columns.filter(function (c) { return c.type !== "calc"; }).map(function (c) { return c.label; }).join(" | ")) +
        "</b></p>" +
        '<textarea id="bgPasteTa" placeholder="Yahan paste karein (Ctrl+V)..."></textarea>' +
        '<div class="form-actions"><button class="btn primary" type="button" onclick="BG.applyPaste()">Add pasted rows</button></div>' +
      "</div>" +
      '<div class="bg-wrap"><table class="bg-table"><thead><tr><th>#</th>' + heads +
        '<th>Status</th><th></th></tr></thead><tbody id="bgBody"></tbody></table></div>' +
      '<div id="bgProg" class="bg-prog hidden"><div class="bar-out"><div id="bgBar" class="bar-in"></div></div><span id="bgProgTxt"></span></div>' +
      '<div class="bg-foot"><div class="bg-totals" id="bgTotals"></div>' +
        '<div class="form-actions" style="margin:0">' +
          '<button class="btn light" type="button" onclick="closeModal()">Cancel</button>' +
          '<button class="btn primary" type="button" onclick="BG.save()">' + esc(cfg.saveLabel) + "</button>" +
        "</div></div>"
    );

    const card = document.querySelector("#modal .modal-card");
    if (card) card.classList.add("wide");
    refreshList();
    addRows(cfg.initialRows || 5);
    focusCell(0, cfg.columns[0].key);
  };

  /* keep unsaved work safe + remove wide class */
  const origClose = window.closeModal;
  window.closeModal = function () {
    if (BG.active) {
      if (BG.saving) {
        toast("Save chal raha hai, thoda ruk jayein.");
        return;
      }
      const dirty = BG.rows.some(function (r) { return !BG.cfg.isEmpty(r); });
      if (dirty && !confirm("Bhari hui rows save nahi hui hain. Band karein?")) return;
      BG.active = false;
    }
    const card = document.querySelector("#modal .modal-card");
    if (card) card.classList.remove("wide");
    origClose();
  };

  /* =========================================================
     1) PURCHASE  (Stock IN)
  ========================================================= */
  function purchaseCfg() {
    return {
      title: "New Purchase — Bulk Entry",
      hint: "Ek invoice ke saare tyres (alag size / brand) ek saath add karein. Stock IN apne aap ban jayega.",
      saveLabel: "Save All Purchases",
      initialRows: 5,
      headerHtml: function () {
        return (
          '<label>Supplier<select id="bh_supplier">' +
            db.suppliers.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + "</option>"; }).join("") +
          "</select></label>" +
          '<label>Invoice No.<input id="bh_invoice" placeholder="Optional"></label>' +
          '<label>Warehouse<select id="bh_warehouse" onchange="BG.hdr(\'warehouse\')">' +
            whOptions().map(function (o) { return '<option value="' + esc(o.value) + '">' + esc(o.label) + "</option>"; }).join("") +
          "</select></label>" +
          '<label>Payment Status<select id="bh_pay"><option>Pending</option><option>Paid</option><option>Partial</option></select></label>'
        );
      },
      columns: [
        { key: "tyreText", label: "Tyre", type: "tyre", w: 300 },
        { key: "qty", label: "Qty", type: "number", w: 80 },
        { key: "rate", label: "Purchase Rate", type: "number", w: 120 },
        { key: "amount", label: "Amount", type: "calc", fmt: function (r) { return money(num(r.qty) * num(r.rate)); } },
        { key: "condition", label: "Condition", type: "select", w: 110, options: function () { return COND; } },
        { key: "locationId", label: "Location", type: "select", w: 170, options: function () { return locOptions(H("warehouse")); } }
      ],
      newRow: function (prev) {
        return {
          tyreText: "", tyreId: "", qty: "", rate: "", _autoRate: true, _condTouched: !!prev,
          condition: prev ? prev.condition : "New",
          locationId: prev && prev.locationId ? prev.locationId : firstLoc(H("warehouse"))
        };
      },
      isEmpty: function (r) { return !r.tyreText && !r.qty; },
      onTyre: function (row, t) {
        if (!t) return;
        if (row.qty === "" || row.qty === undefined) row.qty = "1";
        if (row._autoRate !== false) {
          row.rate = t.purchaseRate ? String(t.purchaseRate) : row.rate;
          row._autoRate = true;
        }
        if (!row._condTouched && t.condition) row.condition = t.condition;
      },
      onEdit: function (row, k) {
        if (k === "rate") row._autoRate = false;
        if (k === "condition") row._condTouched = true;
      },
      onHeader: function (key) {
        if (key === "warehouse") {
          const loc = firstLoc(H("warehouse"));
          BG.rows.forEach(function (r) { r.locationId = loc; });
        }
      },
      validateHeader: function () {
        if (!H("supplier")) return "Supplier select karein.";
        if (!H("warehouse")) return "Warehouse select karein.";
        return "";
      },
      validate: function (row) {
        if (!row.tyreId) return "Tyre list se select karein";
        if (num(row.qty) <= 0) return "Qty 0 se zyada honi chahiye";
        if (num(row.rate) < 0) return "Rate galat hai";
        if (!row.locationId) return "Location select karein (Locations page par banayein)";
        return "";
      },
      totals: function (rows) {
        const q = rows.reduce(function (s, r) { return s + num(r.qty); }, 0);
        const a = rows.reduce(function (s, r) { return s + num(r.qty) * num(r.rate); }, 0);
        return "<span>Rows: <b>" + rows.length + "</b></span><span>Total Qty: <b>" + q + "</b></span><span>Total Amount: <b>" + money(a) + "</b></span>";
      },
      save: function (row) {
        const supplier = db.suppliers.find(function (s) { return String(s.id) === String(H("supplier")); });
        return apiWrite("purchase", {
          "Supplier ID": H("supplier"),
          "Supplier Name": supplier ? supplier.name : "",
          "Invoice No": H("invoice"),
          "Tyre ID": row.tyreId,
          Qty: num(row.qty),
          "Purchase Rate": num(row.rate),
          "Warehouse ID": H("warehouse"),
          "Location ID": row.locationId,
          Condition: row.condition,
          "Payment Status": H("pay"),
          User: "Admin"
        });
      },
      after: function () { return loadBackendData(); }
    };
  }

  window.openPurchase = function () {
    if (!db.suppliers.length) return toast("Please add supplier first.");
    if (!db.tyres.length) return toast("Please add tyre first.");
    if (!db.warehouses.length) return toast("Please add warehouse first.");
    BG.open(purchaseCfg());
  };

  /* =========================================================
     2) WAREHOUSE TRANSFER
  ========================================================= */
  function tyreAttr(row, key) {
    const t = row && row.tyreId ? db.tyres.find(function (x) { return String(x.id) === String(row.tyreId); }) : null;
    return t && t[key] !== undefined && t[key] !== null ? t[key] : "";
  }

  function transferCfg() {
    function stockIn(t) {
      return db.inventory
        .filter(function (x) {
          return String(x.tyreId) === String(t.id) && String(x.warehouseId) === String(H("from")) && Number(x.qty || 0) > 0;
        })
        .reduce(function (s, x) { return s + Number(x.qty || 0); }, 0);
    }
    function pickSource(row) {
      const inv = db.inventory
        .filter(function (x) {
          return String(x.tyreId) === String(row.tyreId) && String(x.warehouseId) === String(H("from")) && Number(x.qty || 0) > 0;
        })
        .sort(function (a, b) { return Number(b.qty) - Number(a.qty); });
      if (inv.length) {
        row.fromLocationId = inv[0].locationId;
        row.condition = inv[0].condition || "New";
      } else {
        row.fromLocationId = firstLoc(H("from"));
      }
    }
    return {
      title: "Warehouse Transfer — Bulk Entry",
      hint: "Ek baar mein 100+ tyres ek godown se doosre mein bhejein. Source se OUT aur destination mein IN apne aap hoga. Sirf wahi tyres dikhte hain jinka source mein stock hai. Upar ke Filter dropdowns (Type, Category, Brand, Repairing, Grade) se Item list chhoti kar sakte hain.",
      saveLabel: "Transfer All",
      initialRows: 5,
      headerHtml: function () {
        const opts = whOptions().map(function (o, i) { return '<option value="' + esc(o.value) + '"' + "" + ">" + esc(o.label) + "</option>"; });
        function flt(id, label, list) {
          return (
            '<label>' + label + '<select id="bh_' + id + '" onchange="BG.hdr(\'filter\')"><option value="">All</option>' +
            list.filter(function (x) { return x !== "OTHER"; }).map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + "</option>"; }).join("") +
            "</select></label>"
          );
        }
        return (
          '<label>From Location (Godown)<select id="bh_from" onchange="BG.hdr(\'from\')">' + opts.join("") + "</select></label>" +
          '<label>To Location (Godown)<select id="bh_to" onchange="BG.hdr(\'to\')">' +
            whOptions().map(function (o, i) { return '<option value="' + esc(o.value) + '"' + (i === 1 ? " selected" : "") + ">" + esc(o.label) + "</option>"; }).join("") +
          "</select></label>" +
          flt("fType", "Filter: Type", MASTER.tyreTypes) +
          flt("fCategory", "Filter: Category", MASTER.categories) +
          flt("fBrand", "Filter: Make / Brand / Country", MASTER.brands) +
          flt("fRepairing", "Filter: Repairing", MASTER.repairing) +
          flt("fGrade", "Filter: Grade", MASTER.grades)
        );
      },
      pool: function () {
        const f = { tyreType: H("fType"), category: H("fCategory"), brand: H("fBrand"), repairing: H("fRepairing"), grade: H("fGrade") };
        return db.tyres.filter(function (t) {
          if (stockIn(t) <= 0) return false;
          return Object.keys(f).every(function (k) { return !f[k] || norm(t[k]) === norm(f[k]); });
        });
      },
      listNote: function (t) { return "Stock: " + stockIn(t); },
      columns: [
        { key: "tyreText", label: "Item", type: "tyre", w: 290 },
        { key: "cType", label: "Type", type: "calc", fmt: function (r) { return esc(tyreAttr(r, "tyreType")); } },
        { key: "cCat", label: "Category", type: "calc", fmt: function (r) { return esc(tyreAttr(r, "category")); } },
        { key: "cBrand", label: "Make / Brand / Country", type: "calc", fmt: function (r) { return esc(tyreAttr(r, "brand")); } },
        { key: "condition", label: "Condition", type: "select", w: 105, options: function () { return COND; } },
        { key: "cRep", label: "Repairing", type: "calc", fmt: function (r) { return esc(tyreAttr(r, "repairing")); } },
        { key: "cGrade", label: "Grade", type: "calc", fmt: function (r) { return esc(tyreAttr(r, "grade")); } },
        {
          key: "avail", label: "Stock", type: "calc",
          fmt: function (r) { return r.tyreId ? String(availQty(r.tyreId, H("from"), r.fromLocationId, r.condition)) : "-"; }
        },
        {
          key: "cLoc", label: "Location (From → To)", type: "calc",
          fmt: function () {
            const a = warehouse(H("from")), b = warehouse(H("to"));
            return esc((a ? a.name : "") + " → " + (b ? b.name : ""));
          }
        },
        { key: "fromLocationId", label: "From Block No.", type: "select", w: 130, options: function () { return locOptions(H("from")); } },
        { key: "toLocationId", label: "To Block No.", type: "select", w: 130, options: function () { return locOptions(H("to")); } },
        { key: "qty", label: "Transfer Qty", type: "number", w: 95 },
        { key: "cPic", label: "Pic", type: "calc", fmt: function (r) { return tyrePicCell(tyreAttr(r, "pic")); } }
      ],
      newRow: function (prev) {
        return {
          tyreText: "", tyreId: "", qty: "", condition: "New",
          fromLocationId: firstLoc(H("from")),
          toLocationId: prev && prev.toLocationId ? prev.toLocationId : firstLoc(H("to"))
        };
      },
      isEmpty: function (r) { return !r.tyreText && !r.qty; },
      onTyre: function (row, t) {
        if (!t) return;
        pickSource(row);
        if (row.qty === "" || row.qty === undefined) row.qty = "1";
      },
      onHeader: function (key) {
        if (key === "from") {
          BG.rows.forEach(function (r) {
            const t = r.tyreId ? db.tyres.find(function (x) { return String(x.id) === String(r.tyreId); }) : null;
            if (t) pickSource(r);
            else r.fromLocationId = firstLoc(H("from"));
          });
        } else if (key === "to") {
          const loc = firstLoc(H("to"));
          BG.rows.forEach(function (r) { r.toLocationId = loc; });
        }
      },
      validateHeader: function () {
        if (!H("from") || !H("to")) return "From aur To warehouse select karein.";
        return "";
      },
      validate: function (row, ctx) {
        if (!row.tyreId) return "Tyre list se select karein";
        const q = num(row.qty);
        if (q <= 0) return "Qty 0 se zyada honi chahiye";
        if (!row.fromLocationId) return "From location select karein";
        if (!row.toLocationId) return "To location select karein";
        if (String(H("from")) === String(H("to")) && String(row.fromLocationId) === String(row.toLocationId)) {
          return "Source aur destination same hain";
        }
        const key = [row.tyreId, H("from"), row.fromLocationId, norm(row.condition)].join("|");
        ctx[key] = (ctx[key] || 0) + q;
        const av = availQty(row.tyreId, H("from"), row.fromLocationId, row.condition);
        if (ctx[key] > av) return "Stock kam hai (available " + av + ")";
        return "";
      },
      totals: function (rows) {
        const q = rows.reduce(function (s, r) { return s + num(r.qty); }, 0);
        return "<span>Rows: <b>" + rows.length + "</b></span><span>Total Qty: <b>" + q + "</b></span>";
      },
      save: function (row) {
        return apiWrite("transfer", {
          "Tyre ID": row.tyreId,
          Qty: num(row.qty),
          "From Warehouse ID": H("from"),
          "From Location ID": row.fromLocationId,
          "To Warehouse ID": H("to"),
          "To Location ID": row.toLocationId,
          Condition: row.condition,
          User: "Admin"
        });
      },
      after: function () { return loadBackendData(); }
    };
  }

  window.openTransfer = function () {
    if (!db.tyres.length) return toast("Please add tyre first.");
    if (db.warehouses.length < 2) return toast("Please add at least two warehouses.");
    BG.open(transferCfg());
  };

  /* =========================================================
     3) TYRE MASTER  (bulk add)
  ========================================================= */
  function findBlock(wh, block) {
    return locsOf(wh).find(function (l) { return norm(l.rack) === norm(block); });
  }
  function tyreKey(t) {
    return [t.brand, t.pattern, t.size, t.condition].map(norm).join("|");
  }

  /* dropdown list = master options + values already used in Tyre Master */
  function optList(key, base, strict) {
    const seen = {}, out = [{ value: "", label: "—" }];
    base.concat(strict ? [] : db.tyres.map(function (t) { return t[key]; })).forEach(function (o) {
      const v = String(o || "").trim(), k = v.toLowerCase();
      if (v && k !== "other" && !seen[k]) { seen[k] = 1; out.push({ value: v, label: v }); }
    });
    out.push({ value: "OTHER", label: "OTHER (type new)" });
    return out;
  }

  function tyreMasterCfg() {
    return {
      title: "Tyre Master — Bulk Add",
      hint: "Ek baar mein 100+ tyres add karein. Column order: Item, Type, Category, Make/Brand, Condition, Repairing, Grade, Stock, Godown, Block No. Stock (Opening Qty) bharne par Godown aur Block No. zaroori hain.",
      saveLabel: "Save All Tyres",
      initialRows: 10,
      headerHtml: function () { return ""; },
      columns: [
        { key: "size", label: "Item (Size)", type: "text", w: 130, ph: "205/55 R16" },
        { key: "tyreType", free: true, label: "Type", type: "select", w: 100, options: function () { return optList("tyreType", MASTER.tyreTypes.concat(["Tyre", "New", "Used", "Retread"])); } },
        { key: "category", free: true, label: "Category", type: "select", w: 115, options: function () { return optList("category", MASTER.categories); } },
        { key: "brand", free: true, label: "Make / Brand / Country", type: "select", w: 150, options: function () { return optList("brand", MASTER.brands, true); } },
        { key: "condition", label: "Condition", type: "select", w: 105, options: function () { return COND; } },
        { key: "repairing", free: true, label: "Repairing", type: "select", w: 130, options: function () { return optList("repairing", MASTER.repairing, true); } },
        { key: "grade", free: true, label: "Grade", type: "select", w: 90, options: function () { return optList("grade", MASTER.grades); } },
        { key: "openStock", label: "Stock (Opening Qty)", type: "number", w: 100 },
        { key: "whId", label: "Location (Godown)", type: "select", w: 170, options: function () { return [{ value: "", label: "—" }].concat(whOptions()); } },
        { key: "block", label: "Block No.", type: "select", w: 110, options: function () { return [{ value: "", label: "—" }].concat(MASTER.blocks.map(function (b) { return { value: "Block " + b, label: "Block " + b }; })); } },
        { key: "purchaseRate", label: "Purchase Rate", type: "number", w: 105 },
        { key: "aRate", label: "A Rate", type: "number", w: 90 },
        { key: "bRate", label: "B Rate", type: "number", w: 90 },
        { key: "cRate", label: "C Rate", type: "number", w: 90 },
        { key: "reorder", label: "Reorder", type: "number", w: 80 }
      ],
      newRow: function (prev) {
        return {
          brand: prev ? prev.brand : "", size: "",
          category: prev ? prev.category : "", tyreType: prev ? prev.tyreType : "", grade: prev ? prev.grade : "", repairing: "", condition: prev ? prev.condition : "New",
          openStock: "", whId: prev ? prev.whId : "", block: prev ? prev.block : "",
          purchaseRate: "", aRate: "", bRate: "", cRate: "", reorder: prev ? prev.reorder : ""
        };
      },
      isEmpty: function (r) { return !r.brand && !r.size && !r.openStock && !r.purchaseRate; },
      validate: function (row) {
        if (!String(row.brand).trim()) return "Brand zaroori hai";
        if (!String(row.size).trim()) return "Size zaroori hai";
        const bad = ["purchaseRate", "aRate", "bRate", "cRate", "reorder"].some(function (k) { return num(row[k]) < 0; });
        if (bad) return "Rate / Reorder negative nahi ho sakta";
        if (num(row.openStock) < 0) return "Stock negative nahi ho sakta";
        if (num(row.openStock) > 0) {
          if (!row.whId) return "Stock ke liye Godown select karein";
          if (!row.block) return "Stock ke liye Block No. select karein";
          if (!findBlock(row.whId, row.block)) return row.block + " is godown mein nahi bana (Warehouses > Setup Godowns & Blocks)";
        }
        return "";
      },
      warn: function (row, ctx) {
        if (row._tyreId) return "";
        if (!ctx.ex) {
          ctx.ex = new Set(db.tyres.map(tyreKey));
          ctx.seen = new Set();
        }
        const k = tyreKey(row);
        if (ctx.ex.has(k)) return "Master mein pehle se hai";
        if (ctx.seen.has(k)) return "List mein repeat hai";
        ctx.seen.add(k);
        return "";
      },
      totals: function (rows) {
        return "<span>Tyres: <b>" + rows.length + "</b></span><span>Total Stock: <b>" + rows.reduce(function (s, r) { return s + num(r.openStock); }, 0) + "</b></span>";
      },
      save: async function (row) {
        const qty = num(row.openStock);
        /* _tyreId: tyre save ho chuka hai, dobara save par sirf stock jayega (duplicate tyre nahi banega) */
        const known = new Set(db.tyres.map(function (t) { return String(t.id); }));
        if (!row._tyreId) {
          row._known = known;
          await apiWrite("saveTyre", {
          "Tyre ID": "",
          Brand: String(row.brand).trim(),
          Pattern: "",
          Size: String(row.size).trim(),
          "Rim Size": "",
          "Load Index": "",
          "Speed Rating": "",
          Position: "",
          "Tube Type": "",
          "Tyre Type": row.tyreType || "Tyre",
          Grade: row.grade || "",
          Category: row.category || "",
          Repairing: row.repairing || "",
          Condition: row.condition,
          DOT: "",
          "Serial No": "",
          "Purchase Rate": num(row.purchaseRate),
          "A Rate": num(row.aRate),
          "B Rate": num(row.bRate),
          "C Rate": num(row.cRate),
          "Reorder Level": num(row.reorder),
          Pic: "",
          Status: "Active",
          User: "Admin"
        });
          if (qty <= 0) return;
          row._tyreId = "?";
        }
        if (row._tyreId === "?") {
          if (!(await refreshTyres())) throw new Error("Tyre save hua, stock nahi. Tyre Master check karke Purchase se stock add karein.");
          const made = db.tyres.filter(function (t) {
            return !row._known.has(String(t.id)) && norm(t.size) === norm(row.size) && norm(t.brand) === norm(row.brand);
          }).pop();
          if (!made) throw new Error("Tyre save hua, stock nahi. Purchase se stock add karein.");
          row._tyreId = made.id;
        }
        if (qty <= 0) return;
        try {
          await apiWrite("purchase", {
            "Supplier ID": "",
            "Supplier Name": "Opening Stock",
            "Invoice No": "OPENING",
            "Tyre ID": row._tyreId,
            Qty: qty,
            "Purchase Rate": num(row.purchaseRate),
            "Warehouse ID": row.whId,
            "Location ID": findBlock(row.whId, row.block).id,
            Condition: row.condition,
            "Payment Status": "Paid",
            Remarks: "Opening stock",
            User: "Admin"
          });
        } catch (e) {
          throw new Error("Tyre save hua, stock fail: " + (e.message || "error"));
        }
      },
      after: async function () { await refreshTyres(); await refreshInventory(); }
    };
  }

  window.openBulkTyres = function () {
    BG.open(tyreMasterCfg());
  };

  /* Tyre Master page: add "Bulk Add" button next to "+ Add Tyre" */
  const origTyresPage = pages.tyres;
  pages.tyres = function () {
    const html = origTyresPage();
    return html.replace(
      /<button[^>]*onclick="openTyre\(\)"[^>]*>[\s\S]*?<\/button>/,
      function (single) {
        return (
          '<div class="actions">' +
          '<button class="btn primary" type="button" onclick="openBulkTyres()">⊞ Bulk Add Tyres</button>' +
          single.replace("btn primary", "btn light") +
          "</div>"
        );
      }
    );
  };

  /* Locations page exists in app.js but had no menu entry / title */
  const origRender = window.render;
  window.render = function () {
    origRender();
    if (currentPage === "locations") {
      const t = el("pageTitle");
      const b = el("breadcrumb");
      if (t) t.textContent = "Warehouse Locations";
      if (b) b.textContent = "Tyre Inventory / Locations";
    }
  };
})();


/* =========================================================
   MASTER SETUP: godowns (warehouses) + Block 1-8 locations
   Safe to run again: existing names/blocks are skipped.
========================================================= */
(function () {
  const same = function (a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  };

  window.setupMasterLocations = async function () {
    const total = Math.max(MASTER.godowns.length, db.warehouses.length) * MASTER.blocks.length;
    if (!confirm(
      MASTER.godowns.length + " warehouses aur har warehouse mein Block 1-" +
      MASTER.blocks.length + " (" + total + " locations) add honge.\n" +
      "Jo pehle se hain woh skip honge. Shuru karein?"
    )) return;

    const status = function (msg) {
      const c = document.getElementById("setupStatus");
      if (c) c.textContent = msg;
      toast(msg);
    };

    try {
      let addedW = 0, addedL = 0, failed = 0;

      for (const name of MASTER.godowns) {
        if (db.warehouses.some(function (w) { return same(w.name, name); })) continue;
        status("Adding warehouse: " + name);
        await apiWrite("saveWarehouse", {
          "Warehouse ID": "",
          "Warehouse Name": name,
          Code: "",
          Address: "",
          Manager: "",
          Contact: "",
          User: "Admin"
        });
        addedW++;
      }

      const wres = await apiGet("getData", { module: "warehouses" });
      db.warehouses = (wres.data || []).map(mapWarehouseFromApi);

      let lres = await apiGet("getData", { module: "locations" });
      db.locations = (lres.data || []).map(mapLocationFromApi);

      let n = 0;
      const targets = [];
      MASTER.godowns.forEach(function (name) {
        const wh = db.warehouses.find(function (w) { return same(w.name, name); });
        if (wh) targets.push(wh); else failed++;
      });
      db.warehouses.forEach(function (w) {
        const has = db.locations.some(function (l) { return String(l.warehouseId) === String(w.id); });
        if (!has && targets.indexOf(w) < 0) targets.push(w);
      });
      for (const wh of targets) {
        const name = wh.name;
        for (const b of MASTER.blocks) {
          n++;
          const rack = "Block " + b;
          const exists = db.locations.some(function (l) {
            return String(l.warehouseId) === String(wh.id) && same(l.rack, rack);
          });
          if (exists) continue;
          status("Locations " + n + "/" + total + " — " + name + " / " + rack);
          try {
            await apiWrite("saveLocation", {
              "Location ID": "",
              "Warehouse ID": wh.id,
              Rack: rack,
              Row: "",
              Bay: "",
              Bin: "",
              "Location Name": rack,
              User: "Admin"
            });
            addedL++;
          } catch (e) {
            console.error(e);
            failed++;
          }
        }
      }

      lres = await apiGet("getData", { module: "locations" });
      db.locations = (lres.data || []).map(mapLocationFromApi);
      saveDB();
      render();
      toast("Done: " + addedW + " warehouses, " + addedL + " locations added" + (failed ? ", " + failed + " failed" : "") + ".");
    } catch (error) {
      console.error(error);
      toast(error.message || "Setup failed.");
    }
  };

  const origWarehouses = pages.warehouses;
  pages.warehouses = function () {
    return origWarehouses().replace(
      /<button[^>]*onclick="openWarehouse\(\)"[^>]*>[\s\S]*?<\/button>/,
      function (single) {
        return '<div class="actions">' +
          '<button class="btn blue" type="button" onclick="setupMasterLocations()">⚙ Setup Godowns &amp; Blocks</button>' +
          single + '</div><div class="muted" id="setupStatus" style="margin-bottom:8px"></div>';
      }
    );
  };
})();


/* =========================================================
   TYRE MASTER PIN LOCK (PIN asked when "Tyre Master" is opened)
========================================================= */
(function () {
  const TYRE_PIN = "3239";
  let unlocked = false;

  window.checkTyrePin = function () {
    const i = document.getElementById("tyrePin");
    if (!i || i.value !== TYRE_PIN) {
      toast("Galat PIN.");
      if (i) { i.value = ""; i.focus(); }
      return;
    }
    unlocked = true;
    closeModal();
    currentPage = "tyres";
    render();
  };

  function askPin() {
    modal(
      "Enter PIN",
      '<p class="muted">Tyre Master kholne ke liye PIN daalein.</p>' +
      '<label>PIN<input id="tyrePin" type="password" inputmode="numeric" autocomplete="off" ' +
      'onkeydown="if(event.key===\'Enter\')checkTyrePin()"></label>' +
      '<div class="form-actions">' +
      '<button class="btn light" type="button" onclick="closeModal()">Cancel</button>' +
      '<button class="btn primary" type="button" onclick="checkTyrePin()">Open</button></div>'
    );
    setTimeout(function () {
      const i = document.getElementById("tyrePin");
      if (i) i.focus();
    }, 50);
  }

  const nav = document.getElementById("nav");
  if (nav) {
    nav.addEventListener("click", function (event) {
      const b = event.target.closest("button[data-page]");
      if (b && b.dataset.page === "tyres" && !unlocked) {
        event.stopImmediatePropagation();
        askPin();
      }
    }, true);
  }

  const lo = document.getElementById("logout");
  if (lo) lo.addEventListener("click", function () { unlocked = false; });

  const prevRender = window.render;
  window.render = function () {
    if (currentPage === "tyres" && !unlocked) currentPage = "dashboard";
    prevRender();
  };
})();