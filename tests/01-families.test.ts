import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput } from "@/lib/ration-desk";

function validFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1111111-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

describe("Feature 1: Families", () => {
  it("R1-a: empty or whitespace name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ name: "   " }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R2-a: valid CNIC is accepted and saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ cnic: "42101-1234567-1" }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      status: "eligible",
    });
  });

  it("R2-b: invalid CNIC format (6 middle digits) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ cnic: "42101-123456-1" }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-123456-1")).toBeUndefined();
  });

  it("R3-a: phone with 10 digits is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ phone: "0300123456" }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R3-b: phone not starting with 03 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ phone: "02131234567" }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R3-c: phone with 12 digits is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ phone: "030012345678" }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R4-a: unknown area is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ area: "Gulshan" }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R5-a: 0 members (just below 1) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 0, income: 0 }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R5-b: 1 member (at lower limit) with income 8000 is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 1, income: 8000 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R5-c: 20 members (at upper limit) with income 160000 is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 20, income: 160000 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R5-d: 21 members (just above 20) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 21, income: 40000 }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R5-e: decimal members (2.5) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 2.5, income: 10000 }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R6-a: monthly income 0 (at lower limit) is accepted as eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 4, income: 0 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R6-b: negative income (-500) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ income: -500 }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R6-c: decimal income (5000.5) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ income: 5000.5 }));
    expect(result).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R7-a: duplicate CNIC is refused and existing family stays unchanged", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily(
      validFamily({ name: "Rashid Ali", cnic: "42101-1234567-1", area: "Orangi" }),
    );
    expect(first).toMatchObject({ ok: true });

    const second = desk.registerFamily(
      validFamily({ name: "Sadia Khan", cnic: "42101-1234567-1", area: "Malir" }),
    );
    expect(second).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Rashid Ali",
      area: "Orangi",
    });
  });

  it("R8-a: exact 8,000 per person is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 5, income: 40000 }));
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: 8,000.33 per person (just above 8,000) is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 3, income: 24001 }));
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-c: exact 12,000 per person is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 5, income: 60000 }));
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: 12,000.20 per person (just above 12,000) is not_eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily(validFamily({ members: 5, income: 60001 }));
    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R9-a: maskCnic hides middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: failed registration does not affect existing saved families", () => {
    const desk = createRationDesk();
    desk.registerFamily(validFamily({ cnic: "42101-1111111-1" }));

    const bad = desk.registerFamily(
      validFamily({ cnic: "42101-2222222-2", phone: "0300123" }),
    );
    expect(bad).toMatchObject({ ok: false });
    expect(desk.getFamily("42101-1111111-1")).toBeDefined();
    expect(desk.getFamily("42101-2222222-2")).toBeUndefined();
  });
});
