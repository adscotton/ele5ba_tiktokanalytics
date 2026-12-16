import {data,threads,themes} from './commuterData.js'
export const review = ['M085','M062','M083','M058','M079','M087','M060','M086','M013','M071'].map(id=>data.find(r=>r.id===id))
export const selection = 'Purposive sample of five travel information and five other messages across four threads, including questions and replies. No rule tuning or fitting. Summary uses original manual v1 labels.'
export const totals = Object.keys(themes).map(theme=>{
 const a=data.filter(r=>r.theme===theme)
 return [theme,a.length,new Set(a.map(r=>r.sender)).size,...['positive','neutral','negative','mixed'].map(s=>a.filter(r=>r.sentiment===s).length)]
})
export const comparison=threads.map(t=>[t.thread,...[0,1].flatMap(i=>{
 const a=data.filter(r=>r.thread===t.thread&&r.theme===totals[i][0])
 return [a.length,new Set(a.map(r=>r.sender)).size]
})])
export const notes = {
 Findings:'Travel information leads by both messages and authors (14 each), just ahead of public response (13 each). Cost appears in more threads but has only five authors. Travel questions give the help desk a concrete action.',
 Context:'M083 uses crying emojis to stress getting lost. It asks for directions without judging the service. M077 uses “left the group” sarcastically to criticize the transport agency.',
 Evidence:'M083 (A82 → A53) asks how to choose a ride. M087 (A86 → A55) asks about an onward ride near Guadalupe. A55 answers in M088 but has not tried it.',
 Partners:'Ask A53 to clarify tracker availability for the 24 distinct incoming commenters. Ask A55 to share local transfer guidance through the two-way A86 exchange. Confirm willingness first.',
 Checks:'Verify stop access and transfers with operators and check tracker release status with its creator. T08 supplies 28 of 33 records. Replies measure attention, not ridership or influence.',
 KPI:'Track the share of travel-information messages receiving a direct answer in the captured sample. M060 and M087 have responses (M061 and M088). Baseline 2/14 = 14.3%. Aim for ≥30% in the next comparable 30 days. A response need not resolve the question.',
 Network:'A53 leads both rankings (24 senders, 24 interactions). Each ordered pair occurs once. Removing A53 cuts the largest undirected component from 27 accounts to 3. M057 and M060 lose their target but M058 and M059 stay linked to A56.'
}
export const decisions = {
  "M085": "Yes",
  "M062": "No",
  "M083": "Yes",
  "M058": "No",
  "M079": "Yes",
  "M087": "Yes",
  "M060": "Yes",
  "M086": "No",
  "M013": "Yes",
  "M071": "No"
}
export const explanation = 'M085 mentions One Ayala and SM Masinag, but the writer objects to the price. The reviewer marked travel information. The original label prioritizes cost because the writer asks for no directions. The summary retains v1 labels.'
