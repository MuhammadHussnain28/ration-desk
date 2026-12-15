# Spec: Ration distribution day

- Feature: 03 Distribution day
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers on distribution day need to verify a family by CNIC, make sure the family is eligible and has not already taken ration this month, check stock availability, deduct the right package from stock, and issue a unique slip number.

## 2. User stories
- As a volunteer, I want to enter a family's CNIC and date to give them their monthly ration, so that eligible families get the right package and a slip number.
- As a volunteer, I want the system to block duplicate monthly collections, ineligible families, and low/insufficient stock, so that mistakes and double-dipping never happen.

## 3. Rules
- R16: Only eligible families can receive ration. Families with status review or not_eligible are refused with a clear message.
- R17: An unregistered CNIC is refused with a clear message.
- R18: A family can receive ration only once per calendar month (YYYY-MM). For example, 2026-12-31 and 2027-01-01 are in different months and both are allowed, whereas two dates in 2026-12 are refused on the second attempt.
- R19: A family of 1 to 4 members gets the Small package (flour 10, rice 5, sugar 2, oil 2, daal 2). A family of 5 or more members gets the Large package (flour 20, rice 10, sugar 4, oil 4, daal 4). If any item does not have enough stock, refuse and change nothing (stock, distributions, and slip numbers stay unchanged).
- R20: Giving ration reduces stock by the exact package amounts.
- R21: Every successful ration receives a sequential slip number starting at SLIP-001 (SLIP-001, SLIP-002, ...). A refused attempt never uses up a slip number.

## 4. Acceptance criteria
- R16-a: Given a registered family with status review, when distributing ration, then it is refused with a clear message and stock/slips stay unchanged.
- R16-b: Given a registered family with status not_eligible, when distributing ration, then it is refused with a clear message and stock/slips stay unchanged.
- R17-a: Given an unregistered CNIC "42101-9999999-9", when distributing ration, then it is refused and stock/slips stay unchanged.
- R18-a: Given an eligible family received ration on "2026-12-05", when distributing again on "2026-12-20" (same month), then it is refused and stock/slips stay unchanged.
- R18-b: Given an eligible family received ration on "2026-12-31", when distributing on "2027-01-01" (next calendar month), then it is accepted with a new slip.
- R19-a: Given an eligible family of 4 (Small limit) and exact Small stock (flour 10, rice 5, sugar 2, oil 2, daal 2), when distributing ration, then it succeeds with the Small package and all stock becomes 0.
- R19-b: Given an eligible family of 5 (Large limit) and stock missing only 1 litre of oil (flour 20, rice 10, sugar 4, oil 3, daal 4), when distributing ration, then it is refused and all stock remains untouched.
- R20-a: Given an eligible family of 5 and stock (flour 50, rice 30, sugar 10, oil 10, daal 10), when distributing ration, then stock drops to (flour 30, rice 20, sugar 6, oil 6, daal 6).
- R21-a: Given two successful rations in a row (with a refused attempt in between), when checking slip numbers, then the first is "SLIP-001" and the second is "SLIP-002" (refused attempt uses no number).

## 5. Edge cases
- Invalid or empty date (e.g., "2026-02-30" or "") is refused and changes nothing.
- Outer spaces around CNIC or date are trimmed before checking.
- A family of 4 members gets Small, while 5 members gets Large (boundary between 4 and 5).
- Multiple failed checks follow a clear order: valid date -> registered CNIC -> eligible status -> not served this calendar month -> sufficient stock.

## 6. Not included
- Printing physical paper slips
- Reversing or deleting a completed distribution
- Approving a review family (handled in a later optional level)

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean—same calendar month or 30 days apart? | Same calendar month (YYYY-MM). So 31 Dec and 1 Jan are different months and both allowed. |
| What does a slip number look like, and does a refused try use one? | Format like SLIP-001, SLIP-002, etc. Refused tries must NOT use up a slip number. |
| Which error comes first if multiple rules fail at once? | Check in order: valid date, registered family, eligible status, once-per-month check, then stock availability. |

## 8. Change log
- v1 (2026-12-15): first version
