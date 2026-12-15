"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type Item,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const EMPTY_STOCK: Record<Item, number> = {
  flour: 0,
  rice: 0,
  sugar: 0,
  oil: 0,
  daal: 0,
};

type SlipDisplay = {
  slip: string;
  familyName: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  pkg: Record<Item, number>;
};

function loadSaved(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DistributePage() {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [lowItems, setLowItems] = useState<Item[]>([...ITEMS]);
  const [slip, setSlip] = useState<SlipDisplay | null>(null);
  const [error, setError] = useState<string | null>(null);

  function syncStock(desk: ReturnType<typeof createRationDesk>) {
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  useEffect(() => {
    setDate(getTodayDate());
    const desk = createRationDesk(loadSaved());
    syncStock(desk);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const desk = createRationDesk(loadSaved());
    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setSlip(null);
      setError(result.error);
      syncStock(desk);
      return;
    }

    const family = desk.getFamily(cnic);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    syncStock(desk);

    setSlip({
      slip: result.slip,
      familyName: family?.name ?? "",
      maskedCnic: maskCnic(cnic),
      area: family?.area ?? "",
      date: date.trim(),
      packageSize: family && family.members <= 4 ? "Small" : "Large",
      pkg: result.package,
    });
    setCnic("");
  }

  return (
    <main>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/families">Families</Link>
        <Link href="/stock">Stock</Link>
        <Link href="/distribute">Distribute</Link>
      </nav>

      <h1>Distribution Day</h1>

      {lowItems.length > 0 && (
        <div className="msg-warn" role="alert">
          Low stock warning (below 20):{" "}
          {lowItems.map((item) => `${ITEM_LABELS[item]} (${stock[item]} ${ITEM_UNITS[item]})`).join(", ")}
        </div>
      )}

      <section className="card">
        <h2>Give Monthly Ration</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="cnic">Family CNIC</label>
              <input
                id="cnic"
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="42101-1234567-1"
              />
            </div>

            <div className="field">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <button type="submit">Give ration</button>
        </form>

        {error && <div className="msg-err">{error}</div>}
      </section>

      {slip && (
        <section className="card">
          <h2>Ration Slip: {slip.slip}</h2>
          <p>
            <strong>Family:</strong> {slip.familyName} ({slip.maskedCnic})<br />
            <strong>Area:</strong> {slip.area}<br />
            <strong>Date:</strong> {slip.date}<br />
            <strong>Package Size:</strong> {slip.packageSize}
          </p>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Given</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>
                    {slip.pkg[item]} {ITEM_UNITS[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="card">
        <h2>Remaining Stock</h2>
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
    </main>
  );
}
