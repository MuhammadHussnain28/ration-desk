/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

type DistributionRecord = {
  slip: string;
  cnic: string;
  date: string;
  month: string;
  area: Area;
  packageSize: "small" | "large";
  package: Record<Item, number>;
};

type StoredData = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: DistributionRecord[];
  lastSlipNumber: number;
};

const CNIC_PATTERN = /^(\d{5})-(\d{7})-(\d)$/;
const PHONE_PATTERN = /^03\d{9}$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOW_STOCK_THRESHOLD = 20;

export const PACKAGES = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } satisfies Record<Item, number>,
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } satisfies Record<Item, number>,
} as const;

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function isValidDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function cloneDistribution(record: DistributionRecord): DistributionRecord {
  return { ...record, package: { ...record.package } };
}

function loadSavedData(saved?: DeskData): StoredData {
  const empty: StoredData = {
    families: [],
    stock: createEmptyStock(),
    distributions: [],
    lastSlipNumber: 0,
  };

  if (!saved || typeof saved !== "object") {
    return empty;
  }

  const record = saved as Partial<StoredData>;
  const families = Array.isArray(record.families)
    ? record.families.map((f) => ({ ...f }))
    : [];

  const stock = createEmptyStock();
  if (record.stock && typeof record.stock === "object") {
    const savedStock = record.stock as Record<string, unknown>;
    for (const item of ITEMS) {
      const value = savedStock[item];
      if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
        stock[item] = value;
      }
    }
  }

  const distributions = Array.isArray(record.distributions)
    ? record.distributions.map((d) => cloneDistribution(d))
    : [];
  const lastSlipNumber =
    typeof record.lastSlipNumber === "number" ? record.lastSlipNumber : 0;

  return { families, stock, distributions, lastSlipNumber };
}

function decideStatus(members: number, income: number): Status {
  // Multiply instead of dividing to avoid floating-point edge rounding on limits.
  if (income <= members * 8000) {
    return "eligible";
  }
  if (income <= members * 12000) {
    return "review";
  }
  return "not_eligible";
}

function validateFamilyInput(
  input: FamilyInput,
  existingFamilies: Family[],
): { ok: true; clean: Omit<Family, "status"> } | Fail {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length === 0) {
    return { ok: false, error: "Head of family name is required." };
  }

  const cnic = typeof input.cnic === "string" ? input.cnic.trim() : "";
  if (!CNIC_PATTERN.test(cnic)) {
    return { ok: false, error: "CNIC must look like 42101-1234567-1." };
  }

  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  if (!PHONE_PATTERN.test(phone)) {
    return { ok: false, error: "Phone must be 11 digits and start with 03." };
  }

  const area = typeof input.area === "string" ? input.area.trim() : "";
  if (!AREAS.includes(area as Area)) {
    return {
      ok: false,
      error: `Area must be one of: ${AREAS.join(", ")}.`,
    };
  }

  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return {
      ok: false,
      error: "Family members must be a whole number from 1 to 20.",
    };
  }

  if (!Number.isInteger(input.income) || input.income < 0) {
    return {
      ok: false,
      error: "Monthly income must be a whole number of rupees (0 or more).",
    };
  }

  if (existingFamilies.some((family) => family.cnic === cnic)) {
    return {
      ok: false,
      error: "A family with this CNIC is already registered.",
    };
  }

  return {
    ok: true,
    clean: {
      name,
      cnic,
      phone,
      area,
      members: input.members,
      income: input.income,
    },
  };
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const trimmed = typeof cnic === "string" ? cnic.trim() : "";
  const match = CNIC_PATTERN.exec(trimmed);
  if (match) {
    return `${match[1]}-*******-${match[3]}`;
  }
  return trimmed.length > 4
    ? `${trimmed.slice(0, 2)}${"*".repeat(trimmed.length - 3)}${trimmed.slice(-1)}`
    : "****";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = loadSavedData(saved);

  return {
    // Rules R1 to R10: validate input, check duplicate CNIC, decide eligibility, save only on success.
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const check = validateFamilyInput(input, state.families);
      if (!check.ok) {
        return check;
      }

      const status = decideStatus(check.clean.members, check.clean.income);
      state.families.push({ ...check.clean, status });
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const cleanCnic = typeof cnic === "string" ? cnic.trim() : "";
      const found = state.families.find((family) => family.cnic === cleanCnic);
      return found ? { ...found } : undefined;
    },

    // Rules R11, R12, R15: add whole positive stock for one of the 5 allowed items.
    addStock(item: string, quantity: number): Result {
      const cleanItem = typeof item === "string" ? item.trim() : "";
      if (!ITEMS.includes(cleanItem as Item)) {
        return {
          ok: false,
          error: `Item must be one of: ${ITEMS.join(", ")}.`,
        };
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return {
          ok: false,
          error: "Quantity must be a whole number above 0.",
        };
      }

      state.stock[cleanItem as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    // Rule R14: item is running low when below 20.
    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] < LOW_STOCK_THRESHOLD);
    },

    // Rules R16 to R21: validate date, family, eligibility, monthly limit, stock, then issue slip.
    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      const cleanDate = typeof date === "string" ? date.trim() : "";
      if (!isValidDate(cleanDate)) {
        return { ok: false, error: "Date must be a valid date in YYYY-MM-DD format." };
      }

      const cleanCnic = typeof cnic === "string" ? cnic.trim() : "";
      const family = state.families.find((f) => f.cnic === cleanCnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }

      if (family.status === "review") {
        return {
          ok: false,
          error: "This family is under review and cannot receive ration yet.",
        };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }

      const month = cleanDate.slice(0, 7);
      if (state.distributions.some((d) => d.cnic === cleanCnic && d.month === month)) {
        return {
          ok: false,
          error: `This family has already received ration in ${month}.`,
        };
      }

      const packageSize = family.members <= 4 ? "small" : "large";
      const pkg = { ...PACKAGES[packageSize] };
      const missing = ITEMS.filter((item) => state.stock[item] < pkg[item]);
      if (missing.length > 0) {
        return {
          ok: false,
          error: `Not enough stock for: ${missing.join(", ")}.`,
        };
      }

      for (const item of ITEMS) {
        state.stock[item] -= pkg[item];
      }
      state.lastSlipNumber += 1;
      const slip = `SLIP-${String(state.lastSlipNumber).padStart(3, "0")}`;

      state.distributions.push({
        slip,
        cnic: cleanCnic,
        date: cleanDate,
        month,
        area: family.area as Area,
        packageSize,
        package: { ...pkg },
      });

      return { ok: true, slip, package: { ...pkg } };
    },

    getMonthlyReport(): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return {
        families: state.families.map((family) => ({ ...family })),
        stock: { ...state.stock },
        distributions: state.distributions.map((d) => cloneDistribution(d)),
        lastSlipNumber: state.lastSlipNumber,
      };
    },
  };
}
