import React, { useEffect, useState } from "react";
import "~/styling/Policy.css";

interface Section {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
  note?: string;
}

const intro = {
  paragraphs: [
    "At BHODROLOK, every order is made specifically for the customer after the order is placed. Because our products are manufactured on demand, orders are sent for production shortly after being received.",
  ],
};

const sections: Section[] = [
  {
    id: "before-processing",
    number: "01",
    title: "Cancellation Before Processing",
    paragraphs: [
      "A cancellation request may be submitted before the order enters production/processing — that is, within 6 hours of placing the order (as soon as possible).",
      "To request a cancellation, contact us as soon as possible at: bhodrolok26pod@gmail.com",
      "Please include your order number and the email address or phone number used to place the order.",
    ],
    note: "A cancellation request is only considered successful once BHODROLOK confirms the cancellation.",
  },
  {
    id: "already-processing",
    number: "02",
    title: "Orders Already in Processing",
    paragraphs: [
      "Once an order has entered the production/processing stage — estimated within 6 hours — it cannot ordinarily be cancelled.",
      "This is because the product may already have been allocated for production, printed, packed or otherwise processed specifically for the customer.",
      "Therefore, simply contacting BHODROLOK after production has begun does not guarantee cancellation.",
    ],
  },
  {
    id: "payment-failure",
    number: "03",
    title: "Cancellation Due to Payment Failure or Suspicious Activity",
    paragraphs: ["BHODROLOK may cancel an order where:"],
    list: [
      "Payment has failed or has not been successfully received.",
      "The order contains materially incomplete or invalid information.",
      "The order appears to involve fraudulent or unauthorised activity.",
      "The order violates applicable laws or our Terms & Conditions.",
      "We are unable to fulfill the order because of circumstances beyond our reasonable control.",
    ],
    note: "Where an order is cancelled by BHODROLOK before fulfillment and payment has already been received, any eligible refund will be processed through the original payment method, subject to applicable payment-processing procedures.",
  },
  {
    id: "unavailability",
    number: "04",
    title: "Product Unavailability or Fulfillment Issues",
    paragraphs: [
      "Although our products are generally made to order, BHODROLOK may occasionally be unable to fulfill an order because of production, material, technical, operational or other unforeseen circumstances.",
      "If BHODROLOK cancels an order for such a reason after payment has been received, the customer will be eligible for a refund of the amount paid for the cancelled order, subject to applicable payment-processing procedures.",
    ],
  },
  {
    id: "cod-orders",
    number: "05",
    title: "COD Orders",
    paragraphs: [
      "For Cash on Delivery orders, cancellation requests must be submitted before the order enters processing — that is, within 6 hours of placing the order (as soon as possible).",
      "Refusing to accept a COD order after it has been dispatched may result in the shipment being returned to origin and may affect eligibility for COD on future orders.",
    ],
  },
  {
    id: "after-dispatch",
    number: "06",
    title: "Cancellation After Dispatch",
    paragraphs: [
      "Once an order has been dispatched, it cannot ordinarily be cancelled through BHODROLOK.",
      "If the product has a manufacturing defect, damage or fulfillment error, the customer may contact BHODROLOK under our Return & Refund Policy.",
    ],
  },
  {
    id: "refund-processing",
    number: "07",
    title: "Refund Processing",
    paragraphs: [
      "Where a cancellation is approved and a refund is applicable, the refund will generally be issued to the original payment method.",
      "The time required for the refunded amount to appear in the customer's account depends on the payment gateway and/or bank or financial institution.",
    ],
  },
  {
    id: "how-to-request",
    number: "08",
    title: "How to Request a Cancellation",
    paragraphs: ["Send your cancellation request to: bhodrolok26pod@gmail.com", "Please include:"],
    list: [
      "Order number",
      "Name used for the order",
      "Email address or phone number used for the order",
      "Reason for cancellation",
    ],
    note: "We recommend submitting cancellation requests within 6 hours of placing the order (as soon as possible) because orders may enter production shortly after purchase.",
  },
  {
    id: "policy-updates",
    number: "09",
    title: "Policy Updates",
    paragraphs: [
      "BHODROLOK may update this Cancellation Policy from time to time.",
      "The latest version will always be published on this page.",
    ],
  },
  {
    id: "contact",
    number: "10",
    title: "Contact",
    paragraphs: ["BHODROLOK", "Email: bhodrolok26pod@gmail.com", "Website: bhodrolok.in"],
  },
];

const CancellationPolicy: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-15% 0px -70% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="p-page">
      <div className="p-shell">
        <aside className="p-toc" aria-label="Table of contents">
          <p className="p-toc__eyebrow">On this page</p>
          <nav>
            <ol className="p-toc__list">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`p-toc__link${activeId === s.id ? " is-active" : ""}`}
                    aria-current={activeId === s.id ? "true" : undefined}
                  >
                    <span className="p-toc__num">{s.number}</span>
                    <span>{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <main className="p-content">
          <header className="p-header">
            <p className="p-header__tag">Bhodrolok / ভদ্রলোক</p>
            <h1 className="p-header__title">Cancellation Policy</h1>
            <p className="p-header__updated">Last updated: August 9, 2026</p>
            {intro.paragraphs.map((p, i) => (
              <p className="p-header__lede" key={i}>
                {p}
              </p>
            ))}
          </header>

          <div className="p-sections">
            {sections.map((s) => (
              <section className="p-section" id={s.id} key={s.id}>
                <div className="p-section__tag" aria-hidden="true">
                  {s.number}
                </div>
                <div className="p-section__body">
                  <h2 className="p-section__title">{s.title}</h2>
                  {s.paragraphs?.map((p, i) => (
                    <p className="p-section__text" key={i}>
                      {p}
                    </p>
                  ))}
                  {s.list && (
                    <ul className="p-section__list">
                      {s.list.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {s.note && <p className="p-section__note">{s.note}</p>}
                </div>
              </section>
            ))}
          </div>

          <footer className="p-footer">
            <p>
              Need to change or cancel an order? Write to{" "}
              <a href="mailto:bhodrolok26pod@gmail.com">bhodrolok26pod@gmail.com</a> as soon as possible — orders
              move into production quickly.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default CancellationPolicy;