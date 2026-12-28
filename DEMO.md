# Five-minute walkthrough

## 0:00–0:40 — Introduce the product

Open the deployed page. Explain that the directory helps researchers distinguish companies with similar registered names.

## 0:40–1:35 — Search

Search `Devgiri Chemicals Private Limited`. Show the five exact matches and compare their company numbers and states. Search `Everline Foods Pvt Ltd` to show a previous-name match.

## 1:35–2:20 — Fuzzy matching and filters

Search `Quillonn Agro India Private Limited`, then `U91543WB1991PTC100411`. Show the identifier match. Filter by state and status, then clear the filters.

## 2:20–3:00 — Edge cases and responsive layout

Enter `nonexistent xyzzy qqqqq` and show the recovery action. Resize to a phone width and expand the filters.

## 3:00–4:00 — Architecture

Show the CSV parser, search ranking and UI files. Explain why a static client is appropriate for 600 records and when you would move search to a server.

## 4:00–5:00 — Verification and AI steering

Run the tests and show the result. Describe how you checked the actual CSV, corrected fuzzy noise after reviewing the UI, and verified duplicate records. Discuss your own decisions and the real exported AI conversation.
