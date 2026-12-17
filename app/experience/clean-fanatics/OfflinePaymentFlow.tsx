import type { CSSProperties } from "react";
import { CreditCard, QrCode, Server, ShieldCheck, Smartphone, Wifi, WifiOff } from "lucide-react";

const actors = [
  { name: "Delivery app", status: "Offline", icon: WifiOff },
  { name: "Customer phone", status: "Online", icon: Smartphone },
  { name: "Backend", status: "Online", icon: Server },
  { name: "Payment gateway", status: "Online", icon: CreditCard },
] as const;

const steps = [
  { from: 0, to: 0, text: "Enter final amount ₹1,850", kind: "entry" },
  { from: 0, to: 1, text: "Display payment request QR", kind: "qr" },
  { from: 1, to: 2, text: "Submit order and amount", kind: "network" },
  { from: 2, to: 3, text: "Create payment request", kind: "network" },
  { from: 3, to: 1, text: "Customer completes payment", kind: "network" },
  { from: 3, to: 2, text: "Payment success webhook", kind: "network" },
  { from: 2, to: 1, text: "Return signed confirmation QR", kind: "qr" },
  { from: 1, to: 0, text: "Delivery person scans confirmation", kind: "qr" },
  { from: 0, to: 0, text: "Verify payment confirmation offline", kind: "verified" },
] as const;

export default function OfflinePaymentFlow() {
  return (
    <section className="case-section offline-payment" id="offline-payments" aria-labelledby="offline-payments-title">
      <p className="eyebrow offline-payment-eyebrow">Field operations · Payment infrastructure</p>
      <h2 id="offline-payments-title">Offline payment confirmation</h2>
      <p>
        I built a two-way QR handoff that lets delivery staff confirm a customer’s payment even when the
        delivery app has no internet connection. The customer’s connected phone relays the payment
        request to the backend and returns a digitally signed confirmation.
      </p>

      <figure className="payment-sequence">
        <figcaption>
          <span><QrCode size={20} aria-hidden="true" /> Payment confirmation sequence</span>
          <span className="payment-sequence-example">Example order · ₹1,850</span>
        </figcaption>
        <div className="payment-sequence-actors" aria-hidden="true">
          {actors.map(({ name, status, icon: Icon }) => (
            <div key={name} className="payment-sequence-actor">
              <Icon size={20} aria-hidden="true" />
              <strong>{name}</strong>
              <span>{status}</span>
            </div>
          ))}
        </div>
        <ol className="payment-sequence-steps" role="list">
          {steps.map(({ from, to, text, kind }) => {
            const local = from === to;
            const direction = local ? "local" : from < to ? "forward" : "backward";
            const columns = local
              ? `${from * 2 + 1} / ${from * 2 + 3}`
              : `${Math.min(from, to) * 2 + 2} / ${Math.max(from, to) * 2 + 2}`;

            return (
              <li key={text} className={`payment-sequence-step payment-sequence-step--${kind} payment-sequence-step--${direction}`}>
                <div className="payment-sequence-message" style={{ "--message-span": columns } as CSSProperties}>
                  <span className="payment-sequence-route">
                    {actors[from].name}{local ? " · Local action" : ` → ${actors[to].name}`}
                  </span>
                  <span className="payment-sequence-label">
                    {kind === "qr" && <QrCode size={15} aria-hidden="true" />}
                    {kind === "verified" && <ShieldCheck size={17} aria-hidden="true" />}
                    {text}
                  </span>
                  {!local && <span className="payment-sequence-arrow" aria-hidden="true" />}
                </div>
              </li>
            );
          })}
        </ol>
      </figure>

      <div className="payment-trust-grid">
        <article className="payment-trust-card">
          <Wifi size={22} aria-hidden="true" />
          <h3>Customer-mediated connectivity</h3>
          <p>The customer’s phone communicates with the backend and gateway. A successful payment webhook triggers the backend’s signed confirmation.</p>
        </article>
        <article className="payment-trust-card">
          <ShieldCheck size={22} aria-hidden="true" />
          <h3>Offline signature verification</h3>
          <p>The delivery app uses a previously downloaded public key to validate the signed receipt and check that the order ID and exact paid amount match.</p>
          <ul className="payment-receipt-fields" aria-label="Signed confirmation fields">
            <li>Order ID</li>
            <li>Paid amount</li>
            <li>Unique transaction reference</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
