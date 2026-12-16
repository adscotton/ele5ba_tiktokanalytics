import {data,threads,method,themes,advisory} from './src/data/commuterData.js'
import {decisions,explanation,review,selection,notes,totals,comparison} from './src/data/results.js'
import {pathToFileURL} from 'node:url'
const {Workbook,SpreadsheetFile}=await import(process.env.ARTIFACT_MODULE?pathToFileURL(process.env.ARTIFACT_MODULE):'@oai/artifact-tool')
let book=Workbook.create()
function sheet(name,headers,rows,widths){
 const s=book.worksheets.add(name)
 const range=s.getRangeByIndexes(1,1,rows.length+2,headers.length)
 range.format.font={name:'Calibri',size:11,color:'#17344D'}
 range.format.wrapText=true
 range.format.rowHeight=38
 s.getRange('B2').values=[[name]]
 s.getRange('B2').format.font={bold:true,size:14,color:'#036E74'}
 s.getRangeByIndexes(2,1,rows.length+1,headers.length).values=[headers,...rows]
 widths.forEach((w,i)=>s.getRangeByIndexes(2,i+1,1,1).format.columnWidth=w)
 const head=s.getRangeByIndexes(2,1,1,headers.length)
 head.format.fill='#153551'
 head.format.font={bold:true,color:'#FFFFFF'}
 rows.forEach((row,i)=>{
 const line=s.getRangeByIndexes(i+3,1,1,headers.length)
 if(i%2===0)line.format.fill='#EAF5F5'
 line.format.rowHeight=Math.max(36,...row.map((x,j)=>18*Math.ceil(String(x).length/(widths[j]*.77))))
 })
 s.freezePanes.freezeRows(3)
 return s
}
async function save(name){
 book.recalculate()
 await (await SpreadsheetFile.exportXlsx(book)).save('public/'+name+'.xlsx')
}

sheet('Advisory',['Topic','EDSA Carousel • TikTok • 17 Nov – 16 Dec 2026'],[['Advice',advisory],...Object.entries(notes),['Review',selection],['Scope','56 prior records plus 43 new complete text comments after overlap removal. Retained 33. Excluded 55 prior (outside window, undated, emoji, generic, repeated text across videos or fandom) and 11 new personal or tangential reactions. Partial text and sticker-only comments omitted before counting.'],['Discovery','Original searches include edsa carousel and edsa carousel experience. Additional public links supplied by team. Exact new search terms and Dec 16 capture date need confirmation.']],[24,98])
sheet('Source Log',['Thread','Author','Topic','Public video','Capture','Window'],threads.map(t=>[t.thread,t.seed_account,t.topic,t.source,t.capture_date,t.date_range]),[15,12,35,72,24,28])
sheet('Messages',['ID','Thread','From','To','Depth','Date (estimated for T08–10)','Comment','Theme','Sentiment'],data.map(r=>[r.id,r.thread,r.sender,r.recipient,r.reply_level,r.date,r.text,r.theme,r.sentiment]),[13,11,10,10,10,22,69,26,16])
sheet('Codebook',['Label','Definition'],[...Object.entries(themes),['Method',method]],[27,88])
sheet('Text Summary',['Theme','Messages','Authors','Positive','Neutral','Negative','Mixed'],totals,[28,14,13,13,13,13,13])
sheet('Comparison',['Thread','Travel messages','Travel authors','Cost messages','Cost authors'],comparison,[19,20,20,20,20])
const ids=[...new Set(data.flatMap(r=>[r.sender,r.recipient]))]
const ranks=ids.map(id=>{
 const incoming=data.filter(r=>r.recipient===id)
 return [id,threads.some(t=>t.seed_account===id)?'Seed':'Participant',new Set(incoming.map(r=>r.sender)).size,incoming.length,data.filter(r=>r.sender===id).length]
}).sort((a,b)=>b[3]-a[3])
sheet('Accounts and rankings',['Account','Role','In-degree','Weighted in-degree','Sent'],ranks,[26,18,15,22,14])
const pairs=Object.groupBy(data,r=>r.sender+'-'+r.recipient)
sheet('Network Edges',['Writer','Target','Weight','Evidence'],Object.values(pairs).map(a=>[a[0].sender,a[0].recipient,a.length,a.map(r=>r.id).join(', ')]),[20,16,12,32])
const v=sheet('Validation',['ID','Initial','Review','Result'],review.map(r=>[r.id,r.theme==='Travel information'?'Yes':'No',null,null]),[26,20,24,20])
v.getRange('D4:D13').dataValidation={rule:{type:'list',values:['Yes','No']}}
v.getRange('D4:D13').format.fill='#FFF2CB'
for(let i=4;i<=13;i++)v.getRange('E'+i).formulas=[['=IF(D'+i+'="","Pending",IF(C'+i+'="Yes",IF(D'+i+'="Yes","TP","FP"),IF(D'+i+'="Yes","FN","TN")))']]
v.getRange('B15:D17').values=[['Initial / reviewer','Yes','No'],['Yes',null,null],['No',null,null]]
v.getRange('C16:D17').formulas=[['TP','FP'],['FN','TN']].map(a=>a.map(x=>'=IF(COUNTIF(E4:E13,"Pending")>0,"",COUNTIF(E4:E13,"'+x+'"))'))
v.getRange('B19:B22').values=[['Precision'],['Recall'],['F1'],['Explain one difficult case or disagreement below']]
v.getRange('C19:C21').formulas=['C16/(C16+D16)','C16/(C16+C17)','2*C16/(2*C16+D16+C17)'].map(x=>['=IF(ISNUMBER(C16),IFERROR('+x+',"Undefined"),"Pending")'])
v.getRange('C19:C21').setNumberFormat('0.00%')
v.getRange('B22:E22').merge()
v.getRange('B23:E25').merge()
v.getRange('B23:E25').format.wrapText=true
v.getRange('B23:E25').format.fill='#FFF2CB'
console.log(ranks[0],ids.length,Object.keys(pairs).length)
v.getRange('D4:D13').values=review.map(r=>[decisions[r.id]])
v.getRange('B23').values=[[explanation]]
v.getRange('B23:E25').format.rowHeight=32
v.getRange('B22').values=[['Disagreement • user worksheet, independence unverified']]
v.getRange('B26').values=[['Agreement']]
v.getRange('C26').formulas=[['=IF(ISNUMBER(C16),(C16+D17)/10,"Pending")']]
v.getRange('C26').setNumberFormat('0.00%')
await save('Carousel')
console.log(v.getRange('C19:C21').values)
