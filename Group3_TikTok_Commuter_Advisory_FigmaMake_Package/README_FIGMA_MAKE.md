# Group 3 – TikTok Commuter Advisory: Figma Make Package

## Purpose
This package contains the current working materials for the Group 3 TikTok Commuter Advisory analytics application and is organized so the files can be uploaded/referenced while rebuilding the application in Figma Make.

## Recommended Figma Make build
Create a responsive desktop-first analytics dashboard with:

1. **Executive Overview**
   - Project title and short description
   - KPI cards: usable messages, accounts, directed edges, dominant theme
   - Theme distribution
   - Sentiment distribution
   - Short advisory / key finding

2. **Comment Explorer**
   - Search box
   - Filters: thread, theme, sentiment
   - Sortable message table
   - Message ID, thread, sender, recipient, theme, sentiment, text
   - Exclude emoji-only messages

3. **Theme Analysis**
   - Route / Schedule Information
   - Service Quality / Comfort
   - Fare / Budget / Funding
   - Infrastructure / Access
   - Public Support / Advocacy
   - Show message counts and sentiment breakdowns

4. **Network Analysis**
   - Directed sender → recipient graph
   - Edge weight = number of direct interactions
   - Account ranking by in-degree and weighted in-degree
   - Connector test showing the current candidate and WCC comparison

5. **Advisory / Action Plan**
   - Priority issue
   - Evidence from message IDs
   - Recommended intervention
   - Possible partner / account
   - KPI and target

## Current screenshot-derived findings
- Working sample: **35 retained readable messages**
- Emoji-only messages excluded: **2**
- Distinct anonymized accounts: **33**
- Directed weighted edges: **31**
- Current highest in-degree candidate: **A05**
- Largest WCC before candidate removal: **12**
- Largest WCC after candidate removal: **12**
- Interpretation: A05 is the highest in-degree account in the current screenshot-derived sample, but removing A05 does not reduce the largest WCC, so it is not established as a cross-thread connector.

## Important limitation
The dataset was transcribed from the supplied screenshots. It is a preliminary working dataset, not a complete export of every TikTok comment/reply. Verify the source threads and complete the remaining messages before treating the analytics as final.

## Source files
- `data/Group3_TikTok_Commuter_Advisory_Data.xlsx` — structured working dataset and analysis sheets.
- `dashboard/Group3_TikTok_Commuter_Advisory_Dashboard.html` — current working interactive HTML prototype.
- `assets/` — supplied screenshot/image references.
- `source_materials/LONG_TEST_4_Analytics_Application.pdf` — assignment requirements.
- `source_materials/Step_by_Step_Plan.pdf` — planning/reference document.

## Figma Make prompt
Paste the following into Figma Make after uploading the package files:

> Build a polished responsive analytics web application called **Group 3 – TikTok Commuter Advisory**. Use the supplied Excel workbook as the data source/reference and the supplied screenshots as source evidence. Recreate the application as a functional dashboard, not a static mockup. Use a clean public-sector / transportation analytics visual language, with a light background, navy/blue accents, cards, compact charts, tables, filters, badges, and clear hierarchy.
>
> Create these pages/tabs: **Overview, Comment Explorer, Theme Analysis, Network Analysis, Advisory**.
>
> Overview: show KPI cards for 35 retained messages, 33 accounts, 31 directed edges, and the current dominant issue. Add theme and sentiment charts plus a concise evidence-based advisory card.
>
> Comment Explorer: make the table searchable and filterable by TikTok thread, theme, and sentiment. Columns should include Message ID, Thread, Sender, Recipient, Reply Level, Message, Theme, Sentiment. Preserve message IDs and anonymized account labels exactly as supplied in the workbook. Do not invent messages.
>
> Theme Analysis: show the five coded themes from the workbook, their message counts, account counts, and sentiment breakdowns. Highlight **Route / Schedule Information** and **Service Quality / Comfort** as important observed themes without claiming unsupported causality.
>
> Network Analysis: render a directed graph using sender → recipient edges from the workbook. Edge thickness should reflect interaction weight. Include a ranking table for in-degree and weighted in-degree. Show the connector test for A05: largest WCC = 12 before removal and 12 after removal. Explain that the current evidence does not establish A05 as a cross-thread connector.
>
> Advisory: present a concise recommendation structure based only on the coded evidence. Include evidence message IDs, recommended action, potential partner/account, KPI, and target. Clearly label screenshot-derived findings as preliminary.
>
> Add interactions: filters update charts and tables, clicking a theme filters the Comment Explorer, clicking an account highlights its network connections, and clicking a message opens its details. Keep the UI usable at desktop and tablet widths.
>
> Do not fabricate additional data. Where information is incomplete, display **Preliminary / Needs Verification** rather than guessing.
