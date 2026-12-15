import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";

function stockAll(desk: ReturnType<typeof createRationDesk>, amount: number) {
  for (const item of ITEMS) {
    desk.addStock(item, amount);
  }
}

describe("Feature 3: Distribution day", () => {
  it("R16-a: review family is refused and changes nothing", () => {
    const desk = createRationDesk();
    stockAll(desk, 30);
    desk.registerFamily({
      name: "Bilal Ahmed",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 5,
      income: 50000, // 10,000 per person -> review
    });

    const result = desk.distribute("42101-1111111-1", "2026-12-14");
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({ flour: 30, rice: 30, sugar: 30, oil: 30, daal: 30 });
  });

  it("R16-b: not_eligible family is refused and changes nothing", () => {
    const desk = createRationDesk();
    stockAll(desk, 30);
    desk.registerFamily({
      name: "Kamran Shah",
      cnic: "42101-2222222-2",
      phone: "03001234567",
      area: "Malir",
      members: 4,
      income: 60000, // 15,000 per person -> not_eligible
    });

    const result = desk.distribute("42101-2222222-2", "2026-12-14");
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({ flour: 30, rice: 30, sugar: 30, oil: 30, daal: 30 });
  });

  it("R17-a: unregistered CNIC is refused and changes nothing", () => {
    const desk = createRationDesk();
    stockAll(desk, 30);

    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({ flour: 30, rice: 30, sugar: 30, oil: 30, daal: 30 });
  });

  it("R18-a: second ration in the same calendar month is refused", () => {
    const desk = createRationDesk();
    stockAll(desk, 50);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    const first = desk.distribute("42101-1111111-1", "2026-12-05");
    expect(first).toMatchObject({ ok: true });

    const second = desk.distribute("42101-1111111-1", "2026-12-20");
    expect(second).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({ flour: 40, rice: 45, sugar: 48, oil: 48, daal: 48 });
  });

  it("R18-b: ration on Dec 31 then Jan 1 (new calendar month) is accepted", () => {
    const desk = createRationDesk();
    stockAll(desk, 50);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(desk.distribute("42101-1111111-1", "2026-12-31")).toMatchObject({ ok: true });
    expect(desk.distribute("42101-1111111-1", "2027-01-01")).toMatchObject({
      ok: true,
      slip: "SLIP-002",
    });
  });

  it("R19-a: family of 4 gets Small package and exact stock hits 0", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);
    desk.registerFamily({
      name: "Nadia Bibi",
      cnic: "42101-3333333-3",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 24000,
    });

    const result = desk.distribute("42101-3333333-3", "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      slip: "SLIP-001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-b: missing even 1 litre of oil for Large package refuses and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 3);
    desk.addStock("daal", 4);
    desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-4444444-4",
      phone: "03001234567",
      area: "Korangi",
      members: 5,
      income: 30000,
    });

    const result = desk.distribute("42101-4444444-4", "2026-12-14");
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 3, daal: 4 });
  });

  it("R20-a: family of 5 reduces stock by Large package amounts", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 50);
    desk.addStock("rice", 30);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-4444444-4",
      phone: "03001234567",
      area: "Korangi",
      members: 5,
      income: 30000,
    });

    const result = desk.distribute("42101-4444444-4", "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
    expect(desk.getStock()).toEqual({ flour: 30, rice: 20, sugar: 6, oil: 6, daal: 6 });
  });

  it("R21-a: slip numbers increment sequentially and refused attempts use no number", () => {
    const desk = createRationDesk();
    stockAll(desk, 50);
    desk.registerFamily({
      name: "Family One",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 3,
      income: 15000,
    });
    desk.registerFamily({
      name: "Family Two",
      cnic: "42101-2222222-2",
      phone: "03001234567",
      area: "Malir",
      members: 6,
      income: 30000,
    });

    const first = desk.distribute("42101-1111111-1", "2026-12-14");
    expect(first).toMatchObject({ ok: true, slip: "SLIP-001" });

    // Refused duplicate attempt must not consume SLIP-002
    const refused = desk.distribute("42101-1111111-1", "2026-12-15");
    expect(refused).toMatchObject({ ok: false });

    const second = desk.distribute("42101-2222222-2", "2026-12-14");
    expect(second).toMatchObject({ ok: true, slip: "SLIP-002" });
  });
});
