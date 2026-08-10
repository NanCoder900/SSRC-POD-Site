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
    "At BHODROLOK, our products are created especially for you after an order is placed. As a print-on-demand brand, products are manufactured specifically against individual customer orders rather than being kept as ready-made inventory.",
    "Because of this made-to-order model, we generally do not accept returns or exchanges for change of mind, incorrect size selection, colour preference, personal preference, or any other reason unrelated to a manufacturing or fulfillment issue.",
    "However, if you receive a product that is defective, damaged, misprinted, or different from what you ordered, we will work with you to resolve the issue.",
  ],
};

const sections: Section[] = [
  {
    id: "eligibility",
    number: "01",
    title: "Eligibility for Replacement or Refund",
    paragraphs: ["You may be eligible for a replacement or refund if:"],
    list: [
      "You received a product that is defective or damaged.",
      "The product has a printing or manufacturing defect.",
      "The product received is materially different from the product you ordered.",
      "You received the wrong product due to an error in fulfillment.",
    ],
    note: "Issues must be reported to BHODROLOK within 4 days of delivery. Requests submitted after this period may not be eligible for replacement or refund.",
  },
  {
    id: "unboxing",
    number: "02",
    title: "Unboxing Evidence",
    paragraphs: [
      "Because our products are made and fulfilled through a print-on-demand process, we strongly recommend recording a continuous unboxing video from the moment the package is opened.",
      "For a defect, damage, wrong product, or printing issue, please provide:",
    ],
    list: [
      "Your order number.",
      "Clear photographs of the product.",
      "Clear photographs of the packaging and shipping label.",
      "A continuous unboxing video, where available.",
      "A brief description of the issue.",
    ],
    note: "The evidence should clearly show the product and the issue being reported. An unboxing video may be required where it is necessary to determine whether damage occurred before, during, or after delivery.",
  },
  {
    id: "damaged-package",
    number: "03",
    title: "Damaged Package on Delivery",
    paragraphs: [
      "If the outer package appears visibly damaged, opened, torn or tampered with when delivered, please:",
    ],
    list: [
      "Photograph or record the package before opening it.",
      "Clearly document the condition of the package and shipping label.",
      "If possible, mention the damage/tampering in the courier delivery remarks.",
      "Contact BHODROLOK as soon as possible.",
    ],
    note: "This information may be required for us to investigate the matter with our fulfillment and logistics partners.",
  },
  {
    id: "wrong-size",
    number: "04",
    title: "Wrong Size Ordered by Customer",
    paragraphs: [
      "Please carefully check the size chart provided on the product page before placing your order.",
      "If you select the wrong size and the product itself is correctly manufactured and fulfilled, we do not offer returns, refunds or exchanges solely because the selected size is incorrect.",
      "If you are unsure about sizing, please contact us before placing your order.",
    ],
  },
  {
    id: "change-of-mind",
    number: "05",
    title: "Change of Mind / Personal Preference",
    paragraphs: ["Returns or refunds are generally not available for:"],
    list: [
      "Change of mind.",
      "Personal preference.",
      "Colour preference where the product delivered reasonably corresponds to the listing.",
      "Incorrect size selected by the customer.",
      "Incorrect product selected by the customer.",
      "The product looking slightly different from how it appeared on a particular screen or device.",
    ],
    note: "Our products are made to order and therefore cannot generally be returned to inventory for resale.",
  },
  {
    id: "colour-variation",
    number: "06",
    title: "Minor Colour Variations",
    paragraphs: [
      "Colours displayed on a screen may vary slightly from the physical product because of differences in screen settings, lighting, photography and printing processes.",
      "Minor colour variation alone does not necessarily constitute a manufacturing defect.",
    ],
  },
  {
    id: "measurement-tolerance",
    number: "07",
    title: "Apparel Measurement Tolerance",
    paragraphs: [
      "For apparel, minor measurement variations may occur during manufacturing.",
      "A measurement difference within approximately ±0.5 inch from the stated product measurements may occur as part of normal manufacturing tolerance and will not, by itself, qualify as a defect.",
    ],
  },
  {
    id: "approved-replacement",
    number: "08",
    title: "Approved Replacement",
    paragraphs: [
      "Where a replacement is approved because of a manufacturing, printing or fulfillment error attributable to BHODROLOK or its fulfillment process, the replacement product will generally be produced and shipped at no additional product or shipping cost to the customer.",
      "Replacement timelines may vary depending on production and delivery conditions.",
    ],
  },
  {
    id: "refunds",
    number: "09",
    title: "Refunds",
    paragraphs: [
      "Where a refund is approved, the refund will generally be issued to the original payment method used for the purchase.",
      "The time required for the refund to appear in the customer's account may depend on the payment gateway, bank or financial institution.",
      "Shipping charges will generally not be refundable unless the issue is attributable to an error in fulfillment or another circumstance in which BHODROLOK determines that a refund of shipping charges is appropriate.",
    ],
  },
  {
    id: "returns",
    number: "10",
    title: "Returns",
    paragraphs: [
      "If BHODROLOK determines that a physical return is necessary for an eligible complaint, we will provide the customer with the applicable return instructions.",
      "Customers should not send products to any address without receiving return instructions from BHODROLOK.",
      "For eligible manufacturing or fulfillment issues, BHODROLOK may arrange or bear the applicable return/replacement cost as appropriate.",
    ],
  },
  {
    id: "lost-shipments",
    number: "11",
    title: "Lost Shipments",
    paragraphs: [
      "If a shipment is confirmed as lost in transit by the applicable logistics provider, BHODROLOK will coordinate with its fulfillment and logistics partners to determine the appropriate resolution.",
      "Depending on the circumstances, the resolution may include a replacement or refund.",
    ],
  },
  {
    id: "rto",
    number: "12",
    title: "Return-to-Origin (RTO) Orders",
    paragraphs: ["An order may be returned to origin if delivery cannot be completed because of reasons such as:"],
    list: [
      "Incorrect or incomplete address.",
      "Recipient being unavailable or unreachable.",
      "Repeated failed delivery attempts.",
      "Refusal to accept the shipment.",
      "Other circumstances attributable to the recipient.",
    ],
    note: "If an order is returned to origin for reasons attributable to the customer, a refund is not automatically guaranteed. If re-shipping is requested, additional shipping or fulfillment costs may apply.",
  },
  {
    id: "how-to-request",
    number: "13",
    title: "How to Request a Return, Replacement or Refund",
    paragraphs: ["To report an eligible issue, contact us at:", "Email: bhodrolok26pod@gmail.com"],
    list: ["Order Number:", "Name:", "Description of the issue:", "Photographs/videos:"],
    note: "Our team will review the request and communicate the next steps.",
  },
  {
    id: "policy-updates",
    number: "14",
    title: "Policy Updates",
    paragraphs: [
      "BHODROLOK reserves the right to modify this Return & Refund Policy from time to time.",
      'Any updated version will be published on this page with a revised "Last Updated" date.',
    ],
  },
  {
    id: "contact",
    number: "15",
    title: "Contact",
    paragraphs: ["BHODROLOK", "Email: bhodrolok26pod@gmail.com", "Website: bhodrolok.in"],
  },
];

const ReturnPolicy: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Among sections currently intersecting the "active band" near the
        // top of the viewport, pick the one closest to the top.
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
            <h1 className="p-header__title">Return &amp; Refund Policy</h1>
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
              Questions about an order? Write to{" "}
              <a href="mailto:bhodrolok26pod@gmail.com">bhodrolok26pod@gmail.com</a> and our team will get back to
              you.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default ReturnPolicy;