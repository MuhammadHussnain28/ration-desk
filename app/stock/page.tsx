"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  PACKAGES,
  createRationDesk,
  type Item,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const EMPTY_STOCK: Record<Item, number> = {
  flour: 0,
  rice: 0,
  sugar: 0,
  oil: 0,
  daal: 0,
};

function loadSaved(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [lowItems, setLowItems] = useState<Item[]>([...ITEMS]);
  const [selectedItem, setSelectedItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("25");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function syncFromDesk(desk: ReturnType<typeof createRationDesk>) {
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  useEffect(() => {
    const desk = createRationDesk(loadSaved());
    syncFromDesk(desk);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const desk = createRationDesk(loadSaved());
    const parsedQty = quantity.trim() === "" ? Number.NaN : Number(quantity);
    const result = desk.addStock(selectedItem, parsedQty);

    if (!result.ok) {
      setFeedback({ ok: false, text: result.error });
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    syncFromDesk(desk);
    setFeedback({
      ok: true,
      text: `Added ${parsedQty} ${ITEM_UNITS[selectedItem]} of ${ITEM_LABELS[selectedItem]}.`,
    });
  }

  return (
    <main>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/families">Families</Link>
        <Link href="/stock">Stock</Link>
        <Link href="/distribute">Distribute</Link>
      </nav>

      <h1>Stock</h1>

      {lowItems.length > 0 && (
        <div className="msg-warn" role="alert">
          Low stock warning (below 20):{" "}
          {lowItems.map((item) => `${ITEM_LABELS[item]} (${stock[item]} ${ITEM_UNITS[item]})`).join(", ")}
        </div>
      )}

      <section className="card">
        <h2>Add Stock</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="item">Item</label>
              <select
                id="item"
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value as Item)}
              >
                {ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {ITEM_LABELS[item]} ({ITEM_UNITS[item]})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>

          <button type="submit">Add stock</button>
        </form>

        {feedback && (
          <div className={feedback.ok ? "msg-ok" : "msg-err"}>{feedback.text}</div>
        )}
      </section>

      <section className="card">
        <h2>Current Stock</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Amount</th>
              <th>Unit</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => {
              const isLow = lowItems.includes(item);
              return (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>{stock[item]}</td>
                  <td>{ITEM_UNITS[item]}</td>
                  <td>
                    <span className={`badge ${isLow ? "badge-review" : "badge-eligible"}`}>
                      {isLow ? "Low" : "OK"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Monthly Ration Packages</h2>
        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Family Size</th>
              <th>Flour (kg)</th>
              <th>Rice (kg)</th>
              <th>Sugar (kg)</th>
              <th>Oil (litres)</th>
              <th>Daal (kg)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Small</td>
              <td>1 to 4 members</td>
              <td>{PACKAGES.small.flour}</td>
              <td>{PACKAGES.small.rice}</td>
              <td>{PACKAGES.small.sugar}</td>
              <td>{PACKAGES.small.oil}</td>
              <td>{PACKAGES.small.daal}</td>
            </tr>
            <tr>
              <td>Large</td>
              <td>5 or more members</td>
              <td>{PACKAGES.large.flour}</td>
              <td>{PACKAGES.large.rice}</td>
              <td>{PACKAGES.large.sugar}</td>
              <td>{PACKAGES.large.oil}</td>
              <td>{PACKAGES.large.daal}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}
