const { faker } = require("@faker-js/faker");
const fs = require("fs");
const path = require("path");

faker.locale = "en";
faker.seed(20261228);

const now = new Date();
const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const randomDate = (maxDays = 90) =>
  daysAgo(faker.number.int({ min: 1, max: maxDays }));
const pick = (array) => faker.helpers.arrayElement(array);

const data = {
  users: [],
  businessPages: [],
  offers: [],
  orders: [],
  favorites: [],
  invoices: [],
  reviews: [],
  adminLogs: [],
  statusHistory: [],
  claims: [],
};

// --------------------------------------------------
// 1. USERS
// --------------------------------------------------

const clients = [];
const entrepreneurs = [];

for (let i = 1; i <= 5; i++) {
  const uid = `client_${i}`;
  const user = {
    uid,
    email: `client${i}@example.com`,
    phone: `+216 ${faker.string.numeric(8)}`,
    displayName: faker.person.fullName(),
    photoURL: `https://i.pravatar.cc/300?img=${i + 10}`,
    role: "client",
    status: "active",
    createdAt: randomDate(180),
    updatedAt: now,
    address: {
      city: pick(["Tunis", "Sfax", "Sousse", "Monastir", "Gabes"]),
      street: faker.location.streetAddress(),
      zipCode: faker.location.zipCode(),
      country: "Tunisia",
    },
  };
  clients.push(user);
  data.users.push(user);
}

// Un client bloqué pour tester le filtre "Bloqués"
clients[4].status = "blocked";
clients[4].blockedAt = randomDate(10);
clients[4].blockedReason = "Comportement suspect";

for (let i = 1; i <= 10; i++) {
  const uid = `entrepreneur_${i}`;
  const user = {
    uid,
    email: `entrepreneur${i}@example.com`,
    phone: `+216 ${faker.string.numeric(8)}`,
    displayName: faker.person.fullName(),
    photoURL: `https://i.pravatar.cc/300?img=${i + 20}`,
    role: "entrepreneur",
    status: "active",
    createdAt: randomDate(180),
    updatedAt: now,
    address: {
      city: pick(["Tunis", "Sfax", "Sousse", "Nabeul", "Gabes"]),
      street: faker.location.streetAddress(),
      zipCode: faker.location.zipCode(),
      country: "Tunisia",
    },
  };
  entrepreneurs.push(user);
  data.users.push(user);
}

// Admin
data.users.push({
  uid: "GDUdlkkrzfhFm1RtmUCikLewQKJ2",
  email: "tostudy2023@gmail.com",
  phone: "+216 70000000",
  displayName: "OpenMarket Admin",
  role: "admin",
  status: "active",
  createdAt: daysAgo(180),
  updatedAt: now,
});

// --------------------------------------------------
// 2. BUSINESS PAGES
// --------------------------------------------------

const categories = [
  "Technology",
  "Fashion",
  "Food",
  "Beauty",
  "Education",
  "Home Services",
  "Electronics",
  "Photography",
  "Construction",
  "Design",
];

for (let i = 0; i < entrepreneurs.length; i++) {
  const owner = entrepreneurs[i];
  const pageId = `page_${i + 1}`;
  const isProductSeller = i % 2 === 0;

  let status = "active";
  if (i === 7) status = "blocked";
  if (i === 8) status = "deleted";

  const page = {
    businessPageId: pageId,
    ownerUserId: owner.uid,
    type: isProductSeller ? "product_seller" : "service_provider",
    businessName: faker.company.name(),
    description: faker.company.catchPhrase() + ". " + faker.lorem.paragraph(),
    logoURL: `https://picsum.photos/seed/logo${i + 1}/300/300`,
    coverURL: `https://picsum.photos/seed/cover${i + 1}/1000/400`,
    categories: [categories[i % categories.length], pick(categories)],
    city: owner.address.city,
    phone: owner.phone,
    email: owner.email,
    socialLinks: {
      facebook: `https://facebook.com/business${i + 1}`,
      instagram: `https://instagram.com/business${i + 1}`,
      whatsapp: `https://wa.me/${owner.phone.replace(/\D/g, "")}`,
    },
    isVerified: faker.datatype.boolean(),
    rating: faker.number.float({ min: 3, max: 5, fractionDigits: 1 }),
    reviewCount: 0,
    orderCount: 0,
    status,
    isDefault: true,
    invoiceSequence: 0,
    createdAt: randomDate(120),
    updatedAt: now,
    ...(status === "blocked"
      ? {
          blockedAt: randomDate(10),
          blockedReason: "Contenu non conforme",
        }
      : {}),
    ...(status === "deleted" ? { deletedAt: randomDate(5) } : {}),
  };

  data.businessPages.push(page);
}

// --------------------------------------------------
// 3. OFFERS
// --------------------------------------------------

for (const page of data.businessPages) {
  const isProductSeller = page.type === "product_seller";

  for (let i = 1; i <= 5; i++) {
    const offerId = `offer_${page.businessPageId}_${i}`;
    const offer = {
      offerId,
      businessPageId: page.businessPageId,
      offerType: isProductSeller ? "product" : "service",
      name: isProductSeller
        ? faker.commerce.productName()
        : `${pick(["Professional", "Premium", "Basic"])} ${pick([
            "Design",
            "Repair",
            "Photography",
            "Cleaning",
            "Consulting",
          ])} Service`,
      description: faker.commerce.productDescription(),
      category: pick(page.categories),
      price: faker.number.float({ min: 15, max: 500, fractionDigits: 2 }),
      currency: "TND",
      ...(isProductSeller
        ? { stock: faker.number.int({ min: 1, max: 100 }) }
        : { duration: pick([30, 60, 90, 120, 180]) }),
      images: [`https://picsum.photos/seed/${offerId}/800/600`],
      isAvailable: true,
      createdAt: randomDate(90),
      updatedAt: now,
    };
    data.offers.push(offer);
  }
}

// --------------------------------------------------
// 4. ORDERS + STATUS HISTORY
// --------------------------------------------------

const orderStatuses = [
  "pending",
  "accepted",
  "rejected",
  "in_progress",
  "completed",
  "cancelled",
];

const statusSequences = {
  pending: ["pending"],
  accepted: ["pending", "accepted"],
  rejected: ["pending", "rejected"],
  in_progress: ["pending", "accepted", "in_progress"],
  completed: ["pending", "accepted", "in_progress", "completed"],
  cancelled: ["pending", "cancelled"],
};

const paymentByStatus = {
  pending: "unpaid",
  accepted: "pending_confirmation",
  rejected: "unpaid",
  in_progress: "paid",
  completed: "paid",
  cancelled: "unpaid",
};

for (let i = 1; i <= 25; i++) {
  const client = pick(clients);
  const page = pick(data.businessPages);
  const pageOffers = data.offers.filter(
    (offer) => offer.businessPageId === page.businessPageId,
  );
  const selectedOffer = pick(pageOffers);
  const quantity =
    selectedOffer.offerType === "product"
      ? faker.number.int({ min: 1, max: 3 })
      : 1;
  const orderId = `order_${i}`;
  const status = pick(orderStatuses);
  const paymentStatus = paymentByStatus[status];
  const paymentMethod = pick([
    "manual_cash",
    "manual_transfer",
    "manual_other",
  ]);
  const createdAt = randomDate(60);

  const order = {
    orderId,
    clientId: client.uid,
    businessPageId: page.businessPageId,
    ownerUserId: page.ownerUserId,
    items: [
      {
        itemId: selectedOffer.offerId,
        itemType: selectedOffer.offerType,
        name: selectedOffer.name,
        unitPrice: selectedOffer.price,
        quantity,
        imageURL: selectedOffer.images[0],
      },
    ],
    totalAmount: Number((selectedOffer.price * quantity).toFixed(2)),
    currency: "TND",
    status,
    paymentStatus,
    paymentMethod,
    ...(paymentStatus === "paid"
      ? {
          paymentReference: `PAY-${faker.string.alphanumeric(8).toUpperCase()}`,
        }
      : {}),
    ...(selectedOffer.offerType === "product"
      ? {
          deliveryAddress: {
            city: client.address.city,
            street: client.address.street,
            zipCode: client.address.zipCode,
          },
        }
      : {}),
    clientNote: faker.datatype.boolean() ? faker.lorem.sentence() : undefined,
    businessNote: undefined,
    createdAt,
    ...(status !== "pending"
      ? { acceptedAt: new Date(createdAt.getTime() + 3600000) }
      : {}),
    ...(status === "completed"
      ? { completedAt: new Date(createdAt.getTime() + 86400000) }
      : {}),
    updatedAt: now,
  };

  Object.keys(order).forEach((key) => {
    if (order[key] === undefined) delete order[key];
  });

  data.orders.push(order);

  const sequence = statusSequences[status];
  sequence.forEach((historyStatus, index) => {
    data.statusHistory.push({
      orderId,
      status: historyStatus,
      changedBy: index === 0 ? client.uid : page.ownerUserId,
      note: `Order ${historyStatus.replace("_", " ")}.`,
      timestamp: new Date(createdAt.getTime() + index * 3600000),
    });
  });

  page.orderCount += 1;
}

// --------------------------------------------------
// 5. INVOICES
// --------------------------------------------------

const completedOrders = data.orders.filter(
  (order) => order.status === "completed",
);

for (const order of completedOrders) {
  const page = data.businessPages.find(
    (p) => p.businessPageId === order.businessPageId,
  );
  const invoiceId = `invoice_${order.orderId}`;
  order.invoiceId = invoiceId;
  page.invoiceSequence += 1;

  data.invoices.push({
    invoiceId,
    orderId: order.orderId,
    clientId: order.clientId,
    businessPageId: page.businessPageId,
    ownerUserId: page.ownerUserId,
    invoiceNumber: `INV-${String(page.invoiceSequence).padStart(5, "0")}`,
    amount: order.totalAmount,
    currency: order.currency,
    issuedAt: order.completedAt,
    sentToClient: true,
    sentAt: order.completedAt,
  });
}

// --------------------------------------------------
// 6. REVIEWS
// --------------------------------------------------

const reviewableOrders = completedOrders.slice(0, 8);

for (const order of reviewableOrders) {
  const page = data.businessPages.find(
    (p) => p.businessPageId === order.businessPageId,
  );

  const review = {
    reviewId: `review_${order.orderId}`,
    orderId: order.orderId,
    clientId: order.clientId,
    businessPageId: page.businessPageId,
    rating: faker.number.int({ min: 3, max: 5 }),
    comment: faker.lorem.sentences(2),
    createdAt: order.completedAt,
  };

  data.reviews.push(review);
  page.reviewCount += 1;
}

for (const page of data.businessPages) {
  const pageReviews = data.reviews.filter(
    (review) => review.businessPageId === page.businessPageId,
  );
  if (pageReviews.length > 0) {
    page.rating = Number(
      (
        pageReviews.reduce((sum, r) => sum + r.rating, 0) / pageReviews.length
      ).toFixed(1),
    );
  }
}

// --------------------------------------------------
// 7. FAVORITES
// --------------------------------------------------

const favoritePairs = new Set();

while (data.favorites.length < 30) {
  const client = pick(clients);
  const favoriteType = pick(["business_page", "product", "service"]);

  let page;
  let offer;

  if (favoriteType === "business_page") {
    page = pick(data.businessPages);
  } else {
    const availableOffers = data.offers.filter(
      (item) => item.offerType === favoriteType,
    );
    if (availableOffers.length === 0) continue;
    offer = pick(availableOffers);
    page = data.businessPages.find(
      (item) => item.businessPageId === offer.businessPageId,
    );
    if (!page) continue;
  }

  const pair =
    favoriteType === "business_page"
      ? `${client.uid}_business_page_${page.businessPageId}`
      : `${client.uid}_${favoriteType}_${offer.offerId}`;

  if (favoritePairs.has(pair)) continue;
  favoritePairs.add(pair);

  data.favorites.push({
    favoriteId: `favorite_${data.favorites.length + 1}`,
    clientId: client.uid,
    type: favoriteType,
    businessPageId: page.businessPageId,
    ...(offer ? { offerId: offer.offerId } : {}),
    createdAt: randomDate(30),
  });
}

// --------------------------------------------------
// 8. CLAIMS
// --------------------------------------------------

const claimSubjects = [
  "Compte bloqué injustement",
  "Commande non reçue",
  "Page business supprimée par erreur",
  "Problème de paiement",
];

for (let i = 1; i <= 6; i++) {
  const client = pick(clients);
  const status = i <= 2 ? "pending" : pick(["accepted", "refused"]);
  const createdAt = randomDate(15);

  data.claims.push({
    id: `claim_${i}`,
    userId: client.uid,
    userName: client.displayName,
    userEmail: client.email,
    subject: pick(claimSubjects),
    reason: faker.lorem.sentences(2),
    status,
    createdAt,
    ...(status !== "pending"
      ? {
          resolvedAt: new Date(createdAt.getTime() + 86400000),
          resolvedBy: "GDUdlkkrzfhFm1RtmUCikLewQKJ2",
          decisionReason:
            status === "accepted"
              ? "Réclamation acceptée par l'admin"
              : "Réclamation refusée",
        }
      : {}),
  });
}

// --------------------------------------------------
// 9. ADMIN LOGS
// --------------------------------------------------

const adminActions = [
  {
    action: "block_user",
    targetType: "user",
    targetId: "client_5",
    targetRole: "client",
    reason: "Comportement suspect",
  },
  {
    action: "unblock_user",
    targetType: "user",
    targetId: "client_5",
    targetRole: "client",
    reason: "Vérification terminée",
  },
  {
    action: "block_business_page",
    targetType: "businessPage",
    targetId: "page_8",
    businessPageType: "product_seller",
    reason: "Contenu non conforme",
  },
  {
    action: "unblock_business_page",
    targetType: "businessPage",
    targetId: "page_8",
    businessPageType: "product_seller",
    reason: "Contenu corrigé",
  },
  {
    action: "delete_business_page",
    targetType: "businessPage",
    targetId: "page_9",
    businessPageType: "service_provider",
    reason: "Fermeture définitive",
  },
  {
    action: "resolve_claim_accept",
    targetType: "claim",
    targetId: "claim_1",
    targetRole: "client",
    reason: "Réclamation fondée",
  },
  {
    action: "resolve_claim_refuse",
    targetType: "claim",
    targetId: "claim_2",
    targetRole: "entrepreneur",
    reason: "Réclamation non fondée",
  },
  {
    action: "login",
    targetType: "user",
    targetId: "GDUdlkkrzfhFm1RtmUCikLewQKJ2",
    targetRole: "admin",
  },
];

adminActions.forEach((item, index) => {
  const log = {
    logId: `log_${index + 1}`,
    adminId: "GDUdlkkrzfhFm1RtmUCikLewQKJ2",
    ...item,
    details: {
      description: `Admin action: ${item.action}`,
    },
    timestamp: randomDate(20),
  };

  // Supprime les champs undefined pour un JSON propre
  Object.keys(log).forEach((key) => {
    if (log[key] === undefined) delete log[key];
  });

  data.adminLogs.push(log);
});

// --------------------------------------------------
// 10. GENERATE JSON
// --------------------------------------------------

const outputPath = path.join(__dirname, "fake-data.json");
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));

console.log("=================================");
console.log(" OpenMarket fake data generated!");
console.log("=================================");
console.log("Users:", data.users.length);
console.log("Business pages:", data.businessPages.length);
console.log("Offers:", data.offers.length);
console.log("Orders:", data.orders.length);
console.log("Favorites:", data.favorites.length);
console.log("Invoices:", data.invoices.length);
console.log("Reviews:", data.reviews.length);
console.log("Claims:", data.claims.length);
console.log("Admin logs:", data.adminLogs.length);
console.log("Status history:", data.statusHistory.length);
console.log("=================================");
