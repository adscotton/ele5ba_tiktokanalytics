export const threads = [
 ['T02','A02','cestlavhi','7717900383376510226','Ortigas to QC route guidance'],
 ['T08','A53','jusssssst_aa','7718645458209443090','EDSA bus tracking project'],
 ['T09','A54','assortedge.org','7717610943953374465','EDSA Carousel explainer'],
 ['T10','A55','micompose','7717900763443498261','Guadalupe station connections']
].map(([thread,seed_account,user,id,topic])=>({thread,seed_account,topic,source:'https://www.tiktok.com/@'+user+'/video/'+id,date_range:'Nov 17 – Dec 16, 2026',capture_date:thread==='T02'?'2026-12-12':'2026-12-16 assumed'}))

export const themes = {
 'Travel information':'App access, rollout, route choice, tracking or features, including direct replies about coverage.',
 'Cost and funding':'Fares, taxes, free access or project funding.',
 'Public response':'Agency responsibility or support for the project and its creator.',
 'Other':'Personal reactions without a more specific issue.'
}
export const shortThemeLabels = Object.fromEntries(Object.keys(themes).map((k,i)=>[k,['Travel info','Cost','Response','Other'][i]]))
export const method = 'Manual v1. Code the main request, then its parent context. Cost takes priority over access for pricing. Praise is positive, criticism negative, factual questions neutral and conflicting evaluations mixed. Relative dates are estimates from assumed Dec 16 capture. IDs follow visible accounts within threads.'
// Source order, age in days (0 = hours), theme index, polarity, text, optional parent and repeated author.
const rows = [
 [3,1,'negative','wag sana lagyan ng tax para di magkaroon ng premium features 🥹🥹'],
 [2,1,'negative','tru, lakas naman nila kung lagyan, dapat nga gov gumagawa nito',56],
 [1,1,'negative','dapat tlaga walang tax yan kasi para yan sa mga magbbyad na already ng tax at pwde nman yan pondohan from our taxes na kesa kinukurakot ng mga officials',56],
 [2,0,'positive','Sana nationwide na ito ang angas ng app'],
 [2,0,'positive','Yessssss let’s achieve this!',59,53],
 [2,0,'neutral','App name?'],
 [1,2,'positive',"God bless sayo ma'am. You are changing the Philippines."],
 [2,2,'positive','ate omgi, im so hanga talaga sayo. I’ve been following you since nakita ko yung first video mo about your app. Sana maging suoerr successful itong app mo!! 🙏 skl we have something like this in Finland its called HSL app.'],
 [2,2,'positive','Thaaanks po🥹. Yessss let’s claim this! This kind of support means a lot to us po🫶.',63,53],
 [0,0,'positive','Dito ako ngaun sa saudi. Meron ganyan app dito which is darb app. Ganyan din sya. Pero mas maganda yan sa edsa since may bus lane walang traffic and monitor mga dating ng bus. Dito sa saudi monitor mo mga time ng bus sa bus stop'],
 [2,2,'positive','Give this girl her time to shine. Ganitong gem ang need ng pilipinas.'],
 [1,2,'negative','naku pag gobyermo gumawa nyan siguro isang daang tao sila hehehe'],
 [1,2,'positive','Cheering on youuuu!!!!'],
 [3,3,'positive','thank you.'],
 [0,0,'neutral','available na sa playstore maam'],
 [2,2,'positive','boosttttt'],
 [1,2,'positive','godbless sayo madam sana mabless po kayo at mag tuloy tuloy ang success ng project nyo 🥰🥰🥰'],
 [0,0,'positive','Nice!!!! Parang sa hk hehe'],
 [2,0,'positive','Hoping soon na maging available to public na 😭'],
 [1,2,'positive','Ginawa ni AI but the execution is yours nice'],
 [2,2,'negative','DOTR left the group'],
 [2,0,'positive','saba may ganito din app sa bgc'],
 [2,2,'positive','salamat sa pinaggagawa mo para sa commuters'],
 [1,2,'positive','good luck....hope it will work out'],
 [2,0,'positive','nakakaproud ka ate ! sana ma approved to sa public'],
 [2,0,'neutral','may gps po ba kayong ininstall sa busses po?'],
 [2,0,'neutral','may app po ba if ano sasakyan mo pag nag commute ka para di ka ma ligaw 😭😭'],
 [2,0,'neutral','what app po?'],
 [5,1,'negative','kaso pamasahe niyan mahal baka buong sahod na. one Ayala to Sm Masinag php160 na.',null,84,'T09'],
 [3,2,'negative','government officials should be the one to try it everyday.',null,85,'T09'],
 [4,0,'neutral','mabilis ba dyan mag book ng joyride pa-mckinley? HAGSHSHSHHA',null,86,'T10'],
 [4,0,'neutral','Di ko pa natry HAHAHA',86,55,'T10'],
]
export const data = [{id:'M013',thread:'T02',sender:'A17',recipient:'A02',reply_level:0,date:'2026-12-12',text:'laking tipid pag ganyannnn',theme:'Cost and funding',sentiment:'positive',include:1},
 ...rows.map(([age,t,sentiment,text,parent,author,thread='T08'],i)=>({
 id:'M'+String(57+i).padStart(3,'0'),thread,sender:'A'+(author??56+i),
 recipient:parent?'A'+parent:threads.find(x=>x.thread===thread).seed_account,
 reply_level:parent?1:0,date:'2026-12-'+(16-age),text,theme:Object.keys(themes)[t],sentiment,include:1
 }))]
export const excludedMessages = Array.from({length:56-1+43-rows.length},(_,i)=>i)
export const advisory = 'Before leaving for the EDSA Carousel, confirm your boarding stop and onward connection with the operator or station staff. Check whether live tracking is available for your trip and allow extra transfer time if you cannot verify an arrival estimate.'
