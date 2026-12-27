import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { BusinessProfile } from "../types/business-page";
import { Order } from "../types/order";

export const generateAndShareInvoice = async (
  order: Order,
  businessProfile: BusinessProfile,
  invoiceNumber: string,
) => {
  // Calcul de la TVA simulée (ex: 20%)
  const subtotal = order.totalAmount;
  const tax = subtotal * 0.2;
  const total = subtotal + tax;

  const html = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 20px; }
          .title { font-size: 28px; font-weight: bold; color: #4F46E5; }
          .info { font-size: 14px; line-height: 1.5; }
          .table { width: 100%; border-collapse: collapse; margin-top: 30px; }
          .table th, .table td { border-bottom: 1px solid #eee; padding: 12px; text-align: left; }
          .table th { font-weight: bold; color: #555; }
          .total-box { margin-top: 30px; text-align: right; font-size: 16px; }
          .total-row { display: flex; justify-content: flex-end; margin-bottom: 8px; }
          .total-row span:first-child { width: 150px; font-weight: bold; }
          .grand-total { font-size: 22px; color: #F59E0B; font-weight: bold; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">FACTURE</div>
            <div class="info" style="margin-top: 10px;">
              <strong>${businessProfile.businessName}</strong><br/>
              ${businessProfile.city}<br/>
              ${businessProfile.phone}
            </div>
          </div>
          <div class="info" style="text-align: right;">
            <strong>Facture N°:</strong> ${invoiceNumber}<br/>
            <strong>Date:</strong> ${new Date().toLocaleDateString()}<br/>
            <strong>Commande:</strong> #${order.orderId.slice(0, 6)}
          </div>
        </div>

        <div class="info">
          <strong>Client :</strong> ${order.deliveryAddress?.street}, ${order.deliveryAddress?.city}
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qté</th>
              <th>Prix Unitaire</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.items
              .map(
                (item) => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.unitPrice.toFixed(2)} €</td>
                <td style="text-align: right;">${(item.unitPrice * item.quantity).toFixed(2)} €</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>

        <div class="total-box">
          <div class="total-row"><span>Sous-total:</span> <span>${subtotal.toFixed(2)} €</span></div>
          <div class="total-row"><span>TVA (20%):</span> <span>${tax.toFixed(2)} €</span></div>
          <div class="total-row grand-total"><span>Total TTC:</span> <span>${total.toFixed(2)} €</span></div>
        </div>

        <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #999;">
          Merci de votre confiance ! Généré par Open Market.
        </div>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html });

    // Vérifie si le partage est disponible sur l'appareil
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Partager la facture",
        UTI: "com.adobe.pdf",
      });
    } else {
      alert("Le partage n'est pas disponible sur cet appareil.");
    }
  } catch (error) {
    console.error("Erreur génération PDF", error);
    alert("Erreur lors de la génération de la facture.");
  }
};
