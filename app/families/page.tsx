"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type Status,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not Eligible",
};

function readFamilies(data: unknown): Family[] {
  if (!data || typeof data !== "object") {
    return [];
  }
  const maybe = (data as { families?: unknown }).families;
  return Array.isArray(maybe) ? (maybe as Family[]) : [];
}

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("4");
  const [income, setIncome] = useState("20000");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const desk = createRationDesk(parsed);
        setFamilies(readFamilies(desk.getData()));
      }
    } catch {
      setFamilies([]);
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let saved: unknown = undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        saved = JSON.parse(raw);
      }
    } catch {
      saved = undefined;
    }

    const desk = createRationDesk(saved);
    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: members.trim() === "" ? Number.NaN : Number(members),
      income: income.trim() === "" ? Number.NaN : Number(income),
    });

    if (!result.ok) {
      setFeedback({ ok: false, text: result.error });
      return;
    }

    const updatedData = desk.getData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    setFamilies(readFamilies(updatedData));
    setFeedback({
      ok: true,
      text: `Family registered (${maskCnic(cnic)}). Status: ${STATUS_LABELS[result.status]}.`,
    });
    setName("");
    setCnic("");
    setPhone("");
  }

  return (
    <main>
      <nav className="nav">
        <Link href="/">Home</Link>
        <Link href="/families">Families</Link>
        <Link href="/stock">Stock</Link>
        <Link href="/distribute">Distribute</Link>
      </nav>

      <h1>Families</h1>

      <section className="card">
        <h2>Register a Family</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="name">Head of Family Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rashid Ali"
              />
            </div>

            <div className="field">
              <label htmlFor="cnic">CNIC</label>
              <input
                id="cnic"
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="42101-1234567-1"
              />
            </div>

            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
              />
            </div>

            <div className="field">
              <label htmlFor="area">Area</label>
              <select
                id="area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                {AREAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="members">Family Members (1 to 20)</label>
              <input
                id="members"
                type="number"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="income">Monthly Income (Rs)</label>
              <input
                id="income"
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
              />
            </div>
          </div>

          <button type="submit">Register</button>
        </form>

        {feedback && (
          <div className={feedback.ok ? "msg-ok" : "msg-err"}>{feedback.text}</div>
        )}
      </section>

      <section className="card">
        <h2>Registered Families ({families.length})</h2>
        {families.length === 0 ? (
          <p>No families registered yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>CNIC</th>
                <th>Area</th>
                <th>Members</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {families.map((family) => (
                <tr key={family.cnic}>
                  <td>{family.name}</td>
                  <td>{maskCnic(family.cnic)}</td>
                  <td>{family.area}</td>
                  <td>{family.members}</td>
                  <td>
                    <span className={`badge badge-${family.status}`}>
                      {STATUS_LABELS[family.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
