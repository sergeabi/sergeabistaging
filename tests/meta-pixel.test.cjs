const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync(process.argv[2] || require('node:path').join(__dirname, '../site/cookies.js'), 'utf8');
const id = '3036842250008720';
const results = [];
function test(name, condition) { assert.ok(condition, name); results.push(name); }
function browser({path="/",host="sergeabi.com",hash="",referrer="",saved={},lang="en"}={}){
 let root, scripts=[],cookies=[],handlers={},winHandlers={},rootHandlers={},data={...saved};
 const node=()=>({innerHTML:"",setAttribute(){},addEventListener(n,f){rootHandlers[n]=f},querySelector(){return null}});
 const document={documentElement:{lang,dir:lang==="ar"?"rtl":"ltr"},referrer,createElement(t){return t==="div"?(root=node()):{}},body:{append(){}},querySelector(){return true},querySelectorAll(){return []},addEventListener(n,f){(handlers[n]??=[]).push(f)},getElementsByTagName(){return [{parentNode:{insertBefore(x){scripts.push(x.src)}}}]},set cookie(x){cookies.push(x)}};
 const location={hostname:host,pathname:path,hash,href:"https://"+host+path+hash};
 const window={addEventListener(n,f){winHandlers[n]=f},dispatchEvent(e){winHandlers[e.type]?.(e)}};
 const localStorage={getItem(k){return data[k]?JSON.stringify(data[k]):null},setItem(k,v){data[k]=JSON.parse(v)}};
 new Function("window","document","location","localStorage","CustomEvent",src)(window,document,location,localStorage,class{constructor(type,opts){this.type=type;this.detail=opts.detail}});
 const choice=action=>rootHandlers.click({target:{closest(){return {dataset:{cookieAction:action}}}}});
 const change=(id,checked)=>rootHandlers.change({target:{id,checked}});
 const click=(href,{audit=false,trusted=true,prevented=false}={})=>{const anchor={href,closest(){return audit?{}:null}};for(const f of handlers.click||[])f({isTrusted:trusted,defaultPrevented:prevented,target:{closest(sel){return sel==="a[href]"?anchor:null}}})};
 const queue=()=>Array.from(window.fbq?.queue??[],a=>Array.from(a));
 const events=()=>queue().filter(x=>x[0]==="trackSingle"||x[0]==="trackSingleCustom");
 return {choice,change,click,queue,events,scripts,cookies,decision:()=>window.sergeCookieConsent.get(),html:()=>root.innerHTML,location};
}
let b=browser({path:"/life-coaching/"});b.click("https://calendly.com/sergeabi/free");test("no events or SDK before consent",b.events().length===0&&b.scripts.length===0);b.choice("customize");b.change("cookie-analytics",true);b.choice("save");b.click("https://wa.me/123");test("analytics-only no Meta",b.decision().analytics&&!b.decision().advertising&&!b.scripts.length);
b=browser({path:"/life-coaching/index.html"});b.choice("accept");test("offer sends PageView + ViewContent once",JSON.stringify(b.events())===JSON.stringify([["trackSingle",id,"PageView"],["trackSingle",id,"ViewContent"]]));b.choice("accept");test("duplicate consent no duplicate views",b.events().length===2);b.click("https://calendly.com/sergeabi/free");b.click("https://wa.me/123?text=private");b.click("https://www.amazon.com/dp/B0HQVL6SVS?tag=xyz");test("correct three custom intent events, no payload",JSON.stringify(b.events().slice(2))===JSON.stringify(["BookingClick","WhatsAppClick","BookClick"].map(x=>["trackSingleCustom",id,x])));b.click("https://www.amazon.com/dp/unrelated");b.click("https://calendly.com/another/free");b.click("https://wa.me.evil.com/123");b.click("https://calendly.com/sergeabi/free",{audit:true});b.click("https://wa.me/123",{trusted:false});b.click("https://wa.me/123",{prevented:true});test("ignore unrelated, audit, synthetic and canceled links",b.events().length===5);b.choice("reject");b.click("https://wa.me/123");test("revoked consent blocks future click events",b.events().length===5&&b.queue().some(x=>x[0]==="consent"&&x[1]==="revoke"));b.choice("accept");test("regrant no duplicate page events",b.events().length===5);b.click("https://api.whatsapp.com/send?phone=123");test("regrant enables eligible click",b.events().length===6);
const valid={version:4,analytics:false,advertising:true,at:Date.now()};
b=browser({path:"/retreats/",saved:{"serge-cookie-choice-v4":valid}});test("returning ad-only consent records retreat view",b.events().length===2&&!b.decision().analytics);
b=browser({path:"/journal/",saved:{"serge-cookie-choice-v4":valid}});test("journal gets PageView only",b.events().length===1);b.click("https://www.amazon.fr/dp/B0HQV6Q4ZZ");test("future/shared-page click handling",b.events().at(-1)[2]==="BookClick");
b=browser({saved:{"serge-cookie-choice-v3":{...valid,version:3,analytics:true}}});test("old GA choice preserved; advertising re-consent required",b.decision().analytics&&!b.decision().advertising&&!b.decision().decided&&!b.scripts.length&&b.html().includes("cookie-banner"));b.choice("reject");test("new rejection overrides old GA preference",!b.decision().analytics);
for(const [name,opts] of [["staging",{host:"staging.sergeabi.com"}],["therapy",{path:"/journal/life-coach-vs-therapist/"}]]){b=browser({...opts,saved:{"serge-cookie-choice-v4":valid}});b.click("https://wa.me/123");test(name+" no SDK or events",!b.scripts.length&&!b.events().length)}
for(const [name,opts] of [["sensitive page",{path:"/spiritual-life-coaching/"}],["audit hash",{hash:"#audit"}],["sensitive referrer",{path:"/life-coaching/",referrer:"https://sergeabi.com/journal/life-coach-vs-therapist/"}],["privacy page",{path:"/privacy.html"}]]){b=browser({...opts,saved:{"serge-cookie-choice-v4":valid}});b.click("https://wa.me/123");test(name+" no new events",b.events().length===1&&b.events()[0][2]==="PageView")}
test("all four localized notices present",["selected offer","certaines interactions","ciertas interacciones","بعض التفاعلات"].every(x=>src.includes(x)));
console.log(results.length + " checks passed:\n" + results.join("\n"));
