import { loadTossPayments } from '@tosspayments/tosspayments-sdk';

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

export async function startTossPayment({ clientKey, customerKey, order, customer }) {
  const tossPayments = await loadTossPayments(clientKey);
  const payment = tossPayments.payment({ customerKey });
  const items = order.items || [];
  const orderName = items.length > 1
    ? `${items[0].productName} 외 ${items.length - 1}건`
    : (items[0]?.productName || 'Marcob. order');
  const origin = window.location.origin;
  const phone = digits(customer?.phone);
  await payment.requestPayment({
    method: 'CARD',
    amount: { currency: 'KRW', value: order.totalAmount },
    orderId: order.ref,
    orderName: String(orderName).slice(0, 100),
    successUrl: `${origin}/checkout/success`,
    failUrl: `${origin}/checkout/fail`,
    customerEmail: customer?.email || undefined,
    customerName: customer?.name || undefined,
    customerMobilePhone: phone.length >= 10 && phone.length <= 11 ? phone : undefined,
    card: {
      useEscrow: false,
      flowMode: 'DEFAULT',
      useCardPoint: false,
      useAppCardOnly: false,
    },
  });
}
