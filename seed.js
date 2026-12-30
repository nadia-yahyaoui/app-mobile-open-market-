const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const fs = require("fs");
const path = require("path");

const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

// --------------------------------------------------
// READ GENERATED DATA
// --------------------------------------------------

const filePath = path.join(__dirname, "fake-data.json");

if (!fs.existsSync(filePath)) {
  throw new Error(
    "fake-data.json introuvable. Execute generate-data.js d'abord.",
  );
}

const rawData = JSON.parse(fs.readFileSync(filePath, "utf8"));

// --------------------------------------------------
// CONVERT ISO DATES TO JAVASCRIPT DATE OBJECTS
// --------------------------------------------------

function convertDates(value) {
  if (Array.isArray(value)) {
    return value.map(convertDates);
  }

  if (value !== null && typeof value === "object") {
    const result = {};

    for (const [key, val] of Object.entries(value)) {
      if (
        typeof val === "string" &&
        (key.endsWith("At") || key === "timestamp")
      ) {
        result[key] = new Date(val);
      } else {
        result[key] = convertDates(val);
      }
    }

    return result;
  }

  return value;
}

// --------------------------------------------------
// PREPARE FIRESTORE WRITES
// --------------------------------------------------

function prepareWrites() {
  const writes = [];

  // USERS
  for (const user of rawData.users) {
    writes.push({
      ref: db.collection("users").doc(user.uid),
      data: user,
    });
  }

  // BUSINESS PAGES
  for (const page of rawData.businessPages) {
    const pageRef = db.collection("businessPages").doc(page.businessPageId);
    writes.push({
      ref: pageRef,
      data: page,
    });
  }

  // OFFERS (SUBCOLLECTION)
  for (const offer of rawData.offers) {
    const offerRef = db
      .collection("businessPages")
      .doc(offer.businessPageId)
      .collection("offers")
      .doc(offer.offerId);

    writes.push({
      ref: offerRef,
      data: offer,
    });
  }

  // ORDERS
  for (const order of rawData.orders) {
    writes.push({
      ref: db.collection("orders").doc(order.orderId),
      data: order,
    });
  }

  // ORDER STATUS HISTORY
  const historyCounters = {};

  for (const history of rawData.statusHistory) {
    const { orderId, ...historyData } = history;
    historyCounters[orderId] = (historyCounters[orderId] || 0) + 1;

    const historyRef = db
      .collection("orders")
      .doc(orderId)
      .collection("statusHistory")
      .doc(`history_${historyCounters[orderId]}`);

    writes.push({
      ref: historyRef,
      data: historyData,
    });
  }

  // FAVORITES
  for (const favorite of rawData.favorites) {
    writes.push({
      ref: db.collection("favorites").doc(favorite.favoriteId),
      data: favorite,
    });
  }

  // INVOICES
  for (const invoice of rawData.invoices) {
    writes.push({
      ref: db.collection("invoices").doc(invoice.invoiceId),
      data: invoice,
    });
  }

  // REVIEWS
  for (const review of rawData.reviews) {
    writes.push({
      ref: db.collection("reviews").doc(review.reviewId),
      data: review,
    });
  }

  // CLAIMS
  for (const claim of rawData.claims ?? []) {
    writes.push({
      ref: db.collection("claims").doc(claim.id),
      data: claim,
    });
  }

  // ADMIN LOGS
  for (const log of rawData.adminLogs) {
    writes.push({
      ref: db.collection("adminLogs").doc(log.logId),
      data: log,
    });
  }

  return writes;
}

// --------------------------------------------------
// COMMIT IN BATCHES
// --------------------------------------------------

async function seed() {
  try {
    const writes = prepareWrites();
    console.log(`Preparing ${writes.length} Firestore documents...`);

    const CHUNK_SIZE = 450;
    let committed = 0;

    for (let i = 0; i < writes.length; i += CHUNK_SIZE) {
      const chunk = writes.slice(i, i + CHUNK_SIZE);
      const batch = db.batch();

      for (const item of chunk) {
        batch.set(item.ref, convertDates(item.data));
      }

      await batch.commit();
      committed += chunk.length;
      console.log(`Progress: ${committed}/${writes.length} documents`);
    }

    console.log("");
    console.log("=================================");
    console.log(" OPENMARKET SEED SUCCESSFUL!");
    console.log("=================================");
    console.log("Users:", rawData.users.length);
    console.log("Business pages:", rawData.businessPages.length);
    console.log("Offers:", rawData.offers.length);
    console.log("Orders:", rawData.orders.length);
    console.log("Favorites:", rawData.favorites.length);
    console.log("Invoices:", rawData.invoices.length);
    console.log("Reviews:", rawData.reviews.length);
    console.log("Claims:", (rawData.claims ?? []).length);
    console.log("Admin logs:", rawData.adminLogs.length);
    console.log("Status history:", rawData.statusHistory.length);
    console.log("Total documents:", committed);
    console.log("=================================");
  } catch (error) {
    console.error("Error while seeding Firestore:", error);
    process.exitCode = 1;
  }
}

seed();
