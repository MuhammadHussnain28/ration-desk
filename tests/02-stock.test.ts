import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

describe("Feature 2: Stock", () => {
  it("R11-a: new desk starts all 5 items at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-a: adding 50 rice succeeds and updates stock", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", 50);
    expect(result).toMatchObject({ ok: true });
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 50,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-b: adding 0 flour is refused and leaves stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    const result = desk.addStock("flour", 0);
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-c: adding -5 flour is refused and leaves stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    const result = desk.addStock("flour", -5);
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-d: adding 2.5 flour is refused and leaves stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    const result = desk.addStock("flour", 2.5);
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-e: unknown item salt is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 25);
    const result = desk.addStock("salt", 10);
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock()).toEqual({
      flour: 25,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R14-a: new desk (all items at 0) lists all 5 items as running low", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-b: item at 19 (just below 20) is running low while 25 is not", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 19);
    desk.addStock("rice", 25);
    desk.addStock("sugar", 25);
    desk.addStock("oil", 25);
    desk.addStock("daal", 25);
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-c: items at 20 (exactly at threshold) are not running low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R15-a: refused negative stock addition leaves oil at 15 and never below 0", () => {
    const desk = createRationDesk();
    desk.addStock("oil", 15);
    const result = desk.addStock("oil", -20);
    expect(result).toMatchObject({ ok: false });
    expect(desk.getStock().oil).toBe(15);
  });
});
