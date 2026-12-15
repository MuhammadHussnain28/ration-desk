# Spec: Stock management and low-stock warnings

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to record incoming ration stock for all 5 items, see current stock amounts, know the Small and Large package quantities, and get an automatic warning whenever any item runs low so stock never runs out unexpectedly.

## 2. User stories
- As a volunteer, I want to add newly arrived stock for an item, so that the available inventory stays accurate.
- As a volunteer, I want to see a warning when any item drops below the low level, so that we can restock before distribution day.
- As a volunteer, I want to see the Small and Large package sizes on the stock screen, so that I know how much each family receives.

## 3. Rules
- R11: The desk tracks 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg). All 5 start at 0 on a new desk.
- R12: Volunteers can add stock to any of the 5 items. The item must be one of the 5 valid items (outer spaces trimmed), and the quantity must be a whole number above 0. Invalid inputs are refused with a clear error and change nothing.
- R13: Each family package has fixed amounts:
  - Small (1 to 4 members): flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 L, daal 2 kg.
  - Large (5 or more members): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 L, daal 4 kg.
- R14: An item is running low when its stock is below 20 (< 20). At 20 or more (>= 20), it is not low.
- R15: Stock can never go below 0.

## 4. Acceptance criteria
- R11-a: Given a new empty desk, when checking current stock, then flour, rice, sugar, oil, and daal are all 0.
- R12-a: Given a desk with 0 rice, when adding 50 rice, then it is accepted and rice stock becomes 50.
- R12-b: Given a desk with 10 flour, when adding 0 flour (just below 1), then it is refused and flour remains 10.
- R12-c: Given a desk with 10 flour, when adding -5 flour, then it is refused and flour remains 10.
- R12-d: Given a desk with 10 flour, when adding 2.5 flour (not a whole number), then it is refused and flour remains 10.
- R12-e: Given an unknown item "salt" with quantity 10, when adding stock, then it is refused and all 5 item stocks remain unchanged.
- R14-a: Given a new desk (all items at 0), when checking low-stock items, then all 5 items are listed as running low.
- R14-b: Given flour is 19 (just below 20) and the other 4 items are 25, when checking low-stock items, then only flour is listed.
- R14-c: Given all 5 items are 20 (exactly at the threshold), when checking low-stock items, then no items are listed as low.
- R15-a: Given oil is 15, when someone tries to add -20 oil, then it is refused and oil remains 15 (never below 0).

## 5. Edge cases
- Adding stock multiple times for the same item sums up accurately (e.g., 15 + 10 = 25).
- An item name with outer spaces like " rice " is trimmed to "rice"; unknown items like "salt" or empty strings are refused.
- Saved stock loaded into a new desk preserves values and stays isolated from later changes on another desk instance.
- Passing NaN or Infinity as quantity is refused and leaves stock unchanged.

## 6. Not included
- Removing or editing stock directly (stock decreases only via ration distribution in Feature 3)
- Custom package sizes or extra items beyond the 5 listed
- Sending low-stock SMS or WhatsApp alerts

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low", and what about at that exact level? | Below 20 (< 20). So 0 and 19 are low, and 20 is enough (not low). |
| Are 0, negative numbers, or decimals like 2.5 allowed when adding stock? | No. Quantity must be a whole number of 1 or more; refused attempts must change nothing. |
| Is the item name case-sensitive or trimmed? | Trim outer spaces and match the 5 exact item keys (flour, rice, sugar, oil, daal). |

## 8. Change log
- v1 (2026-12-15): first version
