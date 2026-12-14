# Spec: Families registration and eligibility

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the welfare desk need to register families in one place instead of a paper register. The system must check every detail, stop duplicate CNICs, decide eligibility from income per person, and hide the middle of the CNIC on screen.

## 2. User stories
- As a volunteer, I want to register a family with its details, so that I know if it is eligible, needs review, or is not eligible.
- As a volunteer, I want to see all registered families with masked CNICs, so that I can verify records without exposing private CNIC numbers.

## 3. Rules
- R1: Every family must have a non-empty head of family name (leading and trailing spaces are trimmed).
- R2: CNIC must match 5 digits, dash, 7 digits, dash, 1 digit, like 42101-1234567-1 (spaces at the ends are trimmed).
- R3: Phone must be exactly 11 digits starting with 03, like 03001234567 (spaces at the ends are trimmed).
- R4: Area must be one of the 5 allowed areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees, 0 or more.
- R7: The same CNIC cannot be registered more than once.
- R8: Eligibility is decided by exact income per person (monthly income divided by members, without rounding):
  - up to Rs 8,000 per person (<= 8,000): eligible
  - more than Rs 8,000 and up to Rs 12,000 (> 8,000 and <= 12,000): review (a supervisor must check; no ration yet)
  - more than Rs 12,000 (> 12,000): not_eligible
- R9: Never show a full CNIC on screen; mask the middle 7 digits like 42101-*******-1.
- R10: If any input is invalid or the CNIC already exists, save nothing and return a clear error message.

## 4. Acceptance criteria
- R1-a: Given a family with an empty name "   ", when it is registered, then it is refused with a clear error and nothing is saved.
- R2-a: Given a family with CNIC "42101-1234567-1", when it is registered with valid other fields, then it is accepted and saved.
- R2-b: Given a family with invalid CNIC "42101-123456-1" (6 middle digits), when it is registered, then it is refused and nothing is saved.
- R3-a: Given a family with 10-digit phone "0300123456", when it is registered, then it is refused and nothing is saved.
- R3-b: Given a family with 11-digit phone "02131234567" (does not start with 03), when it is registered, then it is refused and nothing is saved.
- R3-c: Given a family with 12-digit phone "030012345678", when it is registered, then it is refused and nothing is saved.
- R4-a: Given a family with area "Gulshan" (not in the 5 allowed areas), when it is registered, then it is refused and nothing is saved.
- R5-a: Given a family with 0 members (just below 1), when it is registered, then it is refused and nothing is saved.
- R5-b: Given a family with 1 member (at lower limit) and income 8,000, when it is registered, then it is accepted as eligible.
- R5-c: Given a family with 20 members (at upper limit) and income 160,000, when it is registered, then it is accepted as eligible.
- R5-d: Given a family with 21 members (just above 20), when it is registered, then it is refused and nothing is saved.
- R5-e: Given a family with 2.5 members (not a whole number), when it is registered, then it is refused and nothing is saved.
- R6-a: Given a family with 4 members and income 0 (at lower limit), when it is registered, then it is accepted as eligible.
- R6-b: Given a family with income -500 (just below 0), when it is registered, then it is refused and nothing is saved.
- R6-c: Given a family with income 5000.5 (not a whole number), when it is registered, then it is refused and nothing is saved.
- R7-a: Given CNIC "42101-1234567-1" is already registered, when another family with the same CNIC is registered, then it is refused and the existing family record stays unchanged.
- R8-a: Given a family of 5 with income 40,000 (exactly 8,000 per person), when it is registered, then its status is eligible.
- R8-b: Given a family of 3 with income 24,001 (8,000.33 per person, just above 8,000), when it is registered, then its status is review.
- R8-c: Given a family of 5 with income 60,000 (exactly 12,000 per person), when it is registered, then its status is review.
- R8-d: Given a family of 5 with income 60,001 (12,000.20 per person, just above 12,000), when it is registered, then its status is not_eligible.
- R9-a: Given CNIC "42101-1234567-1", when it is masked for display, then it becomes "42101-*******-1".
- R10-a: Given a desk with 1 saved family, when a registration fails because phone is invalid, then the total saved families remains 1 and the failed family is not saved.

## 5. Edge cases
- Leading or trailing spaces around name, CNIC, or phone (like " 42101-1234567-1 ") are trimmed before validation and saving.
- Income of 0 rupees is valid and results in 0 per person (eligible).
- Non-integer income per person such as 8,000.33 is not rounded down; it strictly falls above 8,000 and becomes review.
- Duplicate CNIC check still catches duplicates even if the second entry has extra spaces around the CNIC.
- A family with status review is saved, and cannot receive ration until approved in a later feature.

## 6. Not included
- Editing or deleting a registered family
- Approving a review family by a supervisor
- Stock, ration distribution, or monthly reports
- Sending SMS or WhatsApp messages

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What if income per person is a decimal like 8,000.33? | Do not round down. Above 8,000 up to 12,000 is review; above 12,000 is not_eligible. |
| Is monthly income of 0 rupees allowed? | Yes, 0 is a valid whole number and makes the family eligible. |
| Are decimal members like 2.5 or spaces around CNIC/phone allowed? | Members must be a whole number 1 to 20. Trim outer spaces around name, CNIC, and phone before checking. |
| What happens to a family with status "review"? | Save it with status review. It cannot receive ration yet (approval is outside this feature). |

## 8. Change log
- v1 (2026-12-14): first version
