# EDSA Carousel • TikTok study

Run `npm ci` and `npm run dev`. Use public/Carousel.xlsx for submission. The older Group1 workbook and Group3 design package are historical. The dashboard summarizes a fixed snapshot. The dashboard and workbook use the submitted worksheet. Independent review remains unverified. The team must confirm platform assignment, actual capture dates, search terms and names before submission.

## Recording guide • 7 minutes

Assign each member a speaking segment and have each describe their own contribution. Split segments if needed.

- 0:00–0:45 Introduce full names, confirmed group number, platform and the decision about which commuter question to address.
- 0:45–1:45 Show the source log, explain relative dates and exclusions, filter Entries to T10, inspect M087 and M088, then clear the filter.
- 1:45–2:45 Compare 14 travel authors with 13 public-response authors and five cost authors. Explain M077 sarcasm and M083 emojis.
- 2:45–3:45 Show the matrix. Explain M085 and report 60% precision, 50% recall and 54.55% F1. Describe who reviewed the sample accurately.
- 3:45–5:00 Select A53 on the network and trace M057–M059. Explain 24 unique senders and 24 interactions. The largest component drops from 27 to three because A56 keeps two replies.
- 5:00–6:15 Compare travel with cost by thread. Trace A82 and A86 to the two partner accounts. Read the advisory and explain the operator checks.
- 6:15–7:00 Show the two responses among 14 travel messages, the 30% goal, and why one dominant thread limits generalization. Group leader submits prototype, workbook and video together.

## Regeneration

The dashboard uses src/data/commuterData.js and src/data/results.js. Run build-study.mjs with Node 24 and @oai/artifact-tool available to regenerate Carousel.xlsx from the saved decisions. Back up completed review answers first. Update narrative figures if the sample changes.
