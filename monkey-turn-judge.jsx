import { useState, useMemo } from "react";

const SETTINGS = [1,2,4,5,6];
const FIVE_COIN_RATES = { 1:1/40, 2:1/35, 4:1/29, 5:1/25, 6:1/23 };
const C = { bg:"#0f172a", card:"#1e293b", border:"#334155", mute:"#64748b", text:"#e2e8f0", sub:"#94a3b8", accent:"#0d9488", red:"#ef4444", orange:"#f97316", yellow:"#eab308", green:"#22c55e", blue:"#3b82f6" };
const SC = { 1:C.mute, 2:C.blue, 4:C.yellow, 5:C.orange, 6:C.red };

const TICKET_OPTIONS = [
  { id:"none", label:"なし", rates:{1:99.9,2:99,4:98.6,5:99.5,6:99}},
  { id:"silver", label:"銀", rates:{1:0,2:0.5,4:0.6,5:0,6:0.6}, hint:"設定2・4・6" },
  { id:"gold", label:"金", rates:{1:0,2:0,4:0.2,5:0.5,6:0.3}, hint:"設定4以上" },
  { id:"rainbow", label:"虹", rates:{1:0,2:0,4:0,5:0,6:0.1}, hint:"設定6" },
];
const MEDAL_OPTIONS = [
  { id:"none", label:"なし", rates:{1:70,2:65,4:50,5:45,6:33}},
  { id:"blue", label:"青", rates:{1:14.4,2:16.5,4:23,5:23,6:21}, hint:"偶数示唆" },
  { id:"yellow", label:"黄", rates:{1:14.4,2:16.5,4:23,5:27,6:41.5}, hint:"高設定示唆（弱）" },
  { id:"black", label:"黒", rates:{1:1.25,2:1.5,4:4,5:4.5,6:4.5}, hint:"高設定示唆（強）" },
];
const TROPHY_OPTIONS = [
  { id:"none", label:"なし", rates:{1:100,2:95,4:92.2,5:90.9,6:90.2}},
  { id:"bronze", label:"銅", rates:{1:0,2:5,4:3.4,5:3.4,6:3.5}, hint:"設定2以上" },
  { id:"gold_t", label:"金", rates:{1:0,2:0,4:4.4,5:3.6,6:3.9}, hint:"設定4以上" },
  { id:"kerot", label:"ケロット", rates:{1:0,2:0,4:0,5:2.1,6:1.6}, hint:"設定5以上" },
  { id:"rainbow_t", label:"虹", rates:{1:0,2:0,4:0,5:0,6:0.8}, hint:"設定6確定" },
];
const SERIF_OPTIONS = [
  { id:"ochitsuke", label:"落ち着くんだ憲二（青）", rates:{1:50,2:40,4:40,5:70,6:40}, hint:"設定5偏り" },
  { id:"kehai", label:"この気配は!?（青）", rates:{1:50,2:60,4:60,5:30,6:60}, hint:"偶数偏り" },
  { id:"otsukare", label:"榎木おつかれ（赤）", rates:{1:0,2:0.75,4:0.75,5:0,6:0.75}, hint:"設定2・4・6" },
  { id:"teiou", label:"榎木これが艇王…（紫）", rates:{1:0,2:0,4:0.25,5:0.5,6:0.25}, hint:"設定4以上" },
];
const DIRECT_OPTIONS = [
  { id:"none", label:"なし", rates:{1:99.6,2:98.8,4:96.8,5:93.7,6:90.1}},
  { id:"strong", label:"強レア役直撃", rates:{1:0.4,2:1.2,4:2,5:3.9,6:6.3}},
  { id:"weak", label:"弱レア役直撃", rates:{1:0,2:0,4:0.6,5:1.2,6:1.75}, hint:"設定4以上濃厚" },
];
const HELMET_OPTIONS = [
  { id:"none", label:"示唆なし", rates:{1:35,2:32,4:25,5:18,6:15}},
  { id:"logo", label:"ロゴあり", rates:{1:12,2:15,4:20,5:22,6:22}},
  { id:"logo_kira", label:"ロゴ+キラキラ", rates:{1:2,2:4,4:10,5:18,6:20}, hint:"通常B/天国濃厚" },
  { id:"logo_v", label:"ロゴ+V", rates:{1:1,2:2,4:5,5:12,6:15}, hint:"天国濃厚" },
];
const RIVAL_OPTIONS = [
  { id:"none", label:"なし", rates:{1:70,2:68.4,4:63.7,5:58.3,6:56}},
  { id:"yes", label:"突入あり", rates:{1:30,2:31.6,4:36.3,5:41.7,6:44}, hint:"高設定ほど多い" },
];
const ALL_CATS = [
  { key:"helmet", title:"ヘルメット", options:HELMET_OPTIONS, multi:true },
  { key:"ticket", title:"舟券", options:TICKET_OPTIONS, multi:true },
  { key:"medal", title:"SGメダル", options:MEDAL_OPTIONS, multi:true },
  { key:"trophy", title:"トロフィー", options:TROPHY_OPTIONS, multi:true },
  { key:"serif", title:"セリフ", options:SERIF_OPTIONS, multi:true },
  { key:"direct", title:"AT直撃", options:DIRECT_OPTIONS, multi:false },
  { key:"rival", title:"ライバルモード", options:RIVAL_OPTIONS, multi:false },
];
const MODEB_CHECKS = [
  { id:"helmet_kira", label:"ヘルメット ロゴ+キラキラ" },
  { id:"helmet_v", label:"ヘルメット ロゴ+V（天国）" },
  { id:"green_serif", label:"激走チャージ後 緑セリフ" },
  { id:"red_serif", label:"澄の赤セリフ" },
  { id:"yellow_ticket", label:"黄色舟券（ライバルモード示唆）" },
  { id:"rival_helmet", label:"波多野以外のヘルメット表示" },
  { id:"1g_rare", label:"AT後1G目にレア役成立" },
];

const TABS = ["5枚役","示唆","やめ時","有利区間","判定"];

// --- Components ---
function Card({ children, style }) {
  return <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:6, padding:"20px 16px", marginBottom:12, ...style }}>{children}</div>;
}
function Label({ children }) {
  return <div style={{ fontSize:11, fontWeight:500, color:C.sub, letterSpacing:"0.05em", textTransform:"uppercase", marginBottom:8 }}>{children}</div>;
}
function Pill({ label, hint, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding:"7px 14px", borderRadius:4, border:`1px solid ${active?C.accent:C.border}`,
      background:active?"rgba(13,148,136,0.12)":"transparent", color:active?C.accent:C.sub,
      fontSize:13, fontWeight:active?600:400, cursor:"pointer", transition:"all 0.15s",
    }}>
      {label}
      {hint && active && <span style={{ display:"block", fontSize:10, color:C.accent, marginTop:2, opacity:0.8 }}>{hint}</span>}
    </button>
  );
}
function Check({ label, checked, onClick }) {
  return (
    <button onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:10, width:"100%", padding:"10px 12px", borderRadius:4, textAlign:"left",
      border:`1px solid ${checked?C.accent:C.border}`, background:checked?"rgba(13,148,136,0.08)":"transparent",
      color:checked?C.text:C.sub, fontSize:13, fontWeight:checked?500:400, cursor:"pointer",
    }}>
      <span style={{ width:18, height:18, borderRadius:3, border:`1.5px solid ${checked?C.accent:C.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:C.accent, flexShrink:0 }}>{checked?"✓":""}</span>
      {label}
    </button>
  );
}

export default function App() {
  const [tab, setTab] = useState(0);
  const [fc, setFc] = useState(0);
  const [tg, setTg] = useState(0);
  const [gi, setGi] = useState("");
  const [fh, setFh] = useState([]);
  const [sel, setSel] = useState({helmet:[],ticket:[],medal:[],trophy:[],serif:[],direct:"none",rival:"none"});
  const [hour, setHour] = useState(19);
  const [lh, setLh] = useState("none");
  const [mb, setMb] = useState([]);
  const [loss, setLoss] = useState(0);
  const [sm, setSm] = useState(0);

  const fr = fc>0?tg/fc:0;
  const togM = (k,id) => setSel(s=>({...s,[k]:s[k].includes(id)?s[k].filter(x=>x!==id):[...s[k],id]}));

  const probs = useMemo(()=>{
    let w={}; SETTINGS.forEach(s=>w[s]=1);
    if(fc>=3&&tg>0){ const o=fc/tg; SETTINGS.forEach(s=>{w[s]*=Math.exp(-Math.abs(o-FIVE_COIN_RATES[s])*tg*0.3);}); }
    ALL_CATS.forEach(cat=>{
      const items=cat.multi?sel[cat.key]:(sel[cat.key]!=="none"?[sel[cat.key]]:[]);
      items.forEach(id=>{const opt=cat.options.find(o=>o.id===id);if(opt)SETTINGS.forEach(s=>{w[s]*=(opt.rates[s]===0?0.001:opt.rates[s]);});});
    });
    const t=SETTINGS.reduce((a,s)=>a+w[s],0);
    const p={}; SETTINGS.forEach(s=>p[s]=t>0?(w[s]/t)*100:0); return p;
  },[fc,tg,sel]);

  const topS=SETTINGS.reduce((a,b)=>(probs[a]||0)>=(probs[b]||0)?a:b);
  const hiP=(probs[4]||0)+(probs[5]||0)+(probs[6]||0);
  const ic=Object.values(sel).flat().filter(x=>x!=="none").length+(fc>0?1:0);

  const est=fc<=0?{t:"---",c:C.mute,d:"データを入力してください"}:fr<=23.5?{t:"設定6",c:C.red,d:"激アツ"}:fr<=25?{t:"設定5寄り",c:C.orange,d:"かなり良い"}:fr<=29?{t:"設定4寄り",c:C.yellow,d:"悪くない"}:fr<=35?{t:"設定2寄り",c:C.blue,d:"微妙"}:{t:"設定1寄り",c:C.mute,d:"キツい"};
  const rel=tg<200?{t:"低",c:C.red,p:20}:tg<500?{t:"やや低",c:C.orange,p:40}:tg<1000?{t:"中",c:C.yellow,p:60}:tg<2000?{t:"やや高",c:C.green,p:80}:{t:"高",c:C.blue,p:100};

  const qa=(()=>{
    if(lh==="logo_v") return {a:"続行",c:C.red,r:"天国濃厚。1周期でAT確定、絶対やめるな"};
    if(lh==="logo_kira") return {a:"続行",c:C.orange,r:"通常B以上濃厚。AT当選まで打ち切り推奨"};
    if(mb.length>0&&hour<21) return {a:"続行",c:C.yellow,r:`モードB根拠 ${mb.length}個。AT当選まで続行`};
    if(mb.length>0&&hour>=21) return {a:"AT1回→判断",c:C.yellow,r:"21時過ぎ。次のAT後ヘルメットでやめ判断"};
    if(loss>=2000&&hiP<60) return {a:"撤退推奨",c:C.red,r:`-${loss}枚で高設定根拠なし。有利区間が重くなる前に撤退`};
    if(hour>=21&&mb.length===0) return {a:"やめてOK",c:C.green,r:"21時過ぎ、モードB根拠なし。ここまで"};
    if(mb.length===0&&lh==="none") return {a:"1周期様子見",c:C.accent,r:"50G・150G舟券と激走チャージ後タッチを確認"};
    return {a:"状況次第",c:C.sub,r:"示唆を集めてから判断"};
  })();

  const SL=1600;
  const smPct=Math.min(100,Math.max(0,((sm+3000)/6000)*100));
  const slPct=((SL+3000)/6000)*100;
  const dist=SL-sm;
  const smC=sm>=SL?C.green:sm>=0?C.accent:sm>=-1000?C.yellow:sm>=-2000?C.orange:C.red;
  const smA=sm>=SL?{t:"切断ライン到達。青島vs波多野突入",c:C.green}:sm>=1000?{t:`切断ラインまで +${dist}枚。もう少し`,c:C.accent}:sm>=0?{t:`切断ラインまで +${dist}枚`,c:C.accent}:sm>=-1000?{t:`切断ラインまで +${dist}枚。射程圏内`,c:C.yellow}:sm>=-2000?{t:`切断ラインまで +${dist}枚。設定4だと回収困難`,c:C.orange}:{t:`切断ラインまで +${dist}枚。撤退検討`,c:C.red};

  const reset=()=>{setFc(0);setTg(0);setGi("");setFh([]);setSel({helmet:[],ticket:[],medal:[],trophy:[],serif:[],direct:"none",rival:"none"});setLh("none");setMb([]);setLoss(0);setSm(0);};

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"-apple-system,'Helvetica Neue',sans-serif", fontSize:14, lineHeight:1.6 }}>
      <div style={{ maxWidth:440, margin:"0 auto", padding:"24px 16px" }}>

        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:11, fontWeight:500, color:C.accent, letterSpacing:"0.12em", marginBottom:4 }}>MONKEY TURN V</div>
          <div style={{ fontSize:24, fontWeight:600, color:C.text, letterSpacing:"-0.02em" }}>設定判別ツール</div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:0, marginBottom:24, borderBottom:`1px solid ${C.border}` }}>
          {TABS.map((t,i)=>(
            <button key={t} onClick={()=>setTab(i)} style={{
              padding:"10px 14px", border:"none", borderBottom:tab===i?`2px solid ${C.accent}`:"2px solid transparent",
              background:"transparent", color:tab===i?C.text:C.mute, fontSize:13, fontWeight:tab===i?600:400,
              cursor:"pointer", transition:"all 0.15s",
            }}>{t}{i===4&&ic>0?` (${ic})`:""}</button>
          ))}
        </div>

        {/* ===== 5枚役 ===== */}
        {tab===0&&(()=>{
          return <>
          <Card style={{ textAlign:"center", border:`1px solid ${est.c}30` }}>
            <div style={{ fontSize:11, color:C.sub, marginBottom:12 }}>現在の5枚役確率</div>
            <div style={{ fontSize:48, fontWeight:600, color:C.text, lineHeight:1, letterSpacing:"-0.03em" }}>
              <span style={{ color:C.sub, fontWeight:400 }}>1/</span><span style={{ color:est.c }}>{fc>0?fr.toFixed(1):"—"}</span>
            </div>
            <div style={{ fontSize:16, fontWeight:600, color:est.c, marginTop:12 }}>{est.t}</div>
            <div style={{ fontSize:12, color:C.sub, marginTop:2 }}>{est.d}</div>

            <div style={{ marginTop:20 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:rel.c, marginBottom:4 }}>
                <span>信頼度：{rel.t}</span><span>{tg}G</span>
              </div>
              <div style={{ height:3, background:C.border, borderRadius:2, overflow:"hidden" }}>
                <div style={{ width:`${rel.p}%`, height:"100%", background:rel.c, transition:"width 0.4s" }}/>
              </div>
            </div>
          </Card>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
            <Card>
              <Label>5枚役カウント</Label>
              <div style={{ fontSize:32, fontWeight:600, color:C.accent, textAlign:"center", marginBottom:12 }}>{fc}</div>
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={()=>fc>0&&setFc(c=>c-1)} style={{ flex:1, padding:10, borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:C.sub, fontSize:16, fontWeight:600, cursor:"pointer" }}>−</button>
                <button onClick={()=>{setFc(c=>c+1);setFh(h=>[...h,{g:tg,c:fc+1}]);}} style={{ flex:2, padding:10, borderRadius:4, border:"none", background:C.accent, color:"#fff", fontSize:16, fontWeight:600, cursor:"pointer" }}>+1</button>
              </div>
            </Card>
            <Card>
              <Label>総ゲーム数</Label>
              <div style={{ fontSize:32, fontWeight:600, color:C.text, textAlign:"center", marginBottom:12 }}>{tg}</div>
              <div style={{ display:"flex", gap:4, marginBottom:6 }}>
                {[-10,+1,+10].map(d=>(
                  <button key={d} onClick={()=>setTg(g=>Math.max(0,g+d))} style={{ flex:1, padding:8, borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:d<0?C.sub:C.text, fontSize:12, fontWeight:600, cursor:"pointer" }}>{d>0?`+${d}`:d}</button>
                ))}
              </div>
              <div style={{ display:"flex", gap:4 }}>
                <input type="number" placeholder="直接入力" value={gi} onChange={e=>setGi(e.target.value)} style={{ flex:2, padding:8, borderRadius:4, border:`1px solid ${C.border}`, background:C.bg, color:C.text, fontSize:13, outline:"none" }}/>
                <button onClick={()=>{const v=parseInt(gi);if(!isNaN(v)&&v>=0){setTg(v);setGi("");}}} style={{ flex:1, padding:8, borderRadius:4, border:"none", background:C.border, color:C.text, fontSize:12, fontWeight:600, cursor:"pointer" }}>SET</button>
              </div>
            </Card>
          </div>

          <Card>
            <Label>設定別確率（実戦値）</Label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:4 }}>
              {[[1,40],[2,35],[4,29],[5,25],[6,23]].map(([s,r])=>{
                const a=fc>0&&Math.abs(fr-r)<=3;
                return <div key={s} style={{ textAlign:"center", padding:"8px 0", borderRadius:4, background:a?`${SC[s]}15`:"transparent", border:a?`1px solid ${SC[s]}40`:"1px solid transparent" }}>
                  <div style={{ fontSize:10, color:SC[s], fontWeight:600 }}>設定{s}</div>
                  <div style={{ fontSize:14, fontWeight:600, color:a?C.text:C.mute }}>1/{r}</div>
                </div>;
              })}
            </div>
          </Card>

          {fh.length>0&&(
            <Card>
              <Label>出現履歴（直近5件）</Label>
              <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
                {fh.slice(-5).reverse().map((h,i)=>(
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:13, padding:"6px 0", borderBottom:i<Math.min(fh.length,5)-1?`1px solid ${C.border}`:"none" }}>
                    <span style={{ color:C.accent, fontWeight:500 }}>{h.c}回目</span>
                    <span style={{ color:C.sub }}>{h.g}G</span>
                    <span style={{ color:C.text }}>1/{h.c>0?(h.g/h.c).toFixed(1):"—"}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          </>;
        })()}

        {/* ===== 示唆 ===== */}
        {tab===1&&ALL_CATS.map(cat=>(
          <Card key={cat.key}>
            <Label>{cat.title}</Label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {cat.options.map(opt=>{
                const a=cat.multi?sel[cat.key].includes(opt.id):sel[cat.key]===opt.id;
                return <Pill key={opt.id} label={opt.label} hint={opt.hint} active={a} onClick={()=>cat.multi?togM(cat.key,opt.id):setSel(s=>({...s,[cat.key]:opt.id}))}/>;
              })}
            </div>
          </Card>
        ))}

        {/* ===== やめ時 ===== */}
        {tab===2&&<>
          <Card style={{ textAlign:"center", border:`1px solid ${qa.c}40` }}>
            <div style={{ fontSize:28, fontWeight:600, color:qa.c, letterSpacing:"-0.02em" }}>{qa.a}</div>
            <div style={{ fontSize:13, color:C.sub, marginTop:8, lineHeight:1.6 }}>{qa.r}</div>
          </Card>

          <Card>
            <Label>現在の時間帯</Label>
            <div style={{ display:"flex", gap:4 }}>
              {[17,18,19,20,21,22].map(h=>(
                <button key={h} onClick={()=>setHour(h)} style={{ flex:1, padding:"8px 0", borderRadius:4, border:`1px solid ${hour===h?C.accent:C.border}`, background:hour===h?"rgba(13,148,136,0.12)":"transparent", color:hour===h?C.accent:h>=21?C.orange:C.sub, fontSize:14, fontWeight:hour===h?600:400, cursor:"pointer" }}>{h}</button>
              ))}
            </div>
          </Card>

          <Card>
            <Label>直近のヘルメット</Label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {[{id:"none",label:"示唆なし"},{id:"logo",label:"ロゴあり"},{id:"logo_kira",label:"ロゴ+キラキラ",hint:"通常B/天国"},{id:"logo_v",label:"ロゴ+V",hint:"天国濃厚"}].map(o=>(
                <Pill key={o.id} label={o.label} hint={o.hint} active={lh===o.id} onClick={()=>setLh(o.id)}/>
              ))}
            </div>
          </Card>

          <Card>
            <Label>モードB根拠チェック</Label>
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              {MODEB_CHECKS.map(c=><Check key={c.id} label={c.label} checked={mb.includes(c.id)} onClick={()=>setMb(e=>e.includes(c.id)?e.filter(x=>x!==c.id):[...e,c.id])}/>)}
            </div>
          </Card>

          <Card>
            <Label>現在のマイナス枚数</Label>
            <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
              {[0,500,1000,1500,2000,3000].map(v=>(
                <button key={v} onClick={()=>setLoss(v)} style={{ padding:"8px 16px", borderRadius:4, border:`1px solid ${loss===v?C.accent:C.border}`, background:loss===v?"rgba(13,148,136,0.12)":"transparent", color:loss===v?C.accent:v>=2000?C.red:C.sub, fontSize:13, fontWeight:loss===v?600:400, cursor:"pointer" }}>{v===0?"±0":`-${v}`}</button>
              ))}
            </div>
          </Card>
        </>}

        {/* ===== 有利区間 ===== */}
        {tab===3&&<>
          <Card style={{ textAlign:"center" }}>
            <div style={{ fontSize:11, color:C.sub, marginBottom:8 }}>有利区間内 差枚数</div>
            <div style={{ fontSize:48, fontWeight:600, color:smC, lineHeight:1, letterSpacing:"-0.03em" }}>
              {sm>=0?"+":""}{sm}
            </div>
            <div style={{ fontSize:11, color:C.sub, marginTop:4 }}>枚</div>

            <div style={{ marginTop:24, position:"relative" }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, color:C.mute, marginBottom:6 }}>
                <span>-3,000</span><span>0</span><span>+1,600</span><span>+3,000</span>
              </div>
              <div style={{ height:8, background:C.border, borderRadius:4, position:"relative", overflow:"visible" }}>
                <div style={{ position:"absolute", left:`${slPct}%`, top:-4, bottom:-4, width:2, background:C.green, borderRadius:1 }}/>
                <div style={{ position:"absolute", left:"50%", top:0, bottom:0, width:1, background:C.mute, opacity:0.3 }}/>
                <div style={{ position:"absolute", left:`${smPct}%`, top:"50%", transform:"translate(-50%,-50%)", width:14, height:14, borderRadius:"50%", background:smC, border:`2px solid ${C.text}`, zIndex:2 }}/>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, marginTop:8 }}>
                <span style={{ color:C.mute }}>マイナス圏</span>
                <span style={{ color:C.green }}>↑ 切断ライン</span>
              </div>
            </div>

            <div style={{ marginTop:16, padding:12, background:C.bg, borderRadius:4 }}>
              <div style={{ fontSize:13, color:smA.c, fontWeight:500 }}>{smA.t}</div>
            </div>
          </Card>

          <Card>
            <Label>差枚数を更新</Label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, marginBottom:8 }}>
              {[-500,-100,-50,-10].map(v=>(
                <button key={v} onClick={()=>setSm(s=>s+v)} style={{ padding:10, borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:C.red, fontSize:13, fontWeight:500, cursor:"pointer" }}>{v}</button>
              ))}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, marginBottom:8 }}>
              {[+10,+50,+100,+500].map(v=>(
                <button key={v} onClick={()=>setSm(s=>s+v)} style={{ padding:10, borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:C.green, fontSize:13, fontWeight:500, cursor:"pointer" }}>+{v}</button>
              ))}
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <input type="number" placeholder="直接入力" onChange={e=>{const v=parseInt(e.target.value);if(!isNaN(v))setSm(v);}} style={{ flex:2, padding:10, borderRadius:4, border:`1px solid ${C.border}`, background:C.bg, color:C.text, fontSize:13, outline:"none" }}/>
              <button onClick={()=>setSm(0)} style={{ padding:"10px 16px", borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:C.sub, fontSize:12, fontWeight:500, cursor:"pointer" }}>リセット</button>
            </div>
          </Card>

          <Card>
            <Label>設定別 回収力（1,000Gあたり期待値）</Label>
            <div style={{ fontSize:13, lineHeight:2 }}>
              <div style={{ color:SC[4] }}>設定4（104%）→ 約+60枚</div>
              <div style={{ color:SC[5] }}>設定5（110%）→ 約+150枚</div>
              <div style={{ color:SC[6] }}>設定6（114%）→ 約+210枚</div>
            </div>
            {sm<-1500&&<div style={{ marginTop:12, padding:10, background:"rgba(239,68,68,0.08)", borderRadius:4, fontSize:12, color:C.red, fontWeight:500 }}>差枚 -1,500以下は設定4だと回収困難。設定5以上の確信がなければ撤退推奨。</div>}
          </Card>
        </>}

        {/* ===== 総合判定 ===== */}
        {tab===4&&<>
          <Card style={{ textAlign:"center", border:`1px solid ${hiP>=80?C.red:hiP>=60?C.orange:hiP>=40?C.yellow:C.mute}40` }}>
            <div style={{ fontSize:11, color:C.sub, marginBottom:8 }}>総合判定</div>
            <div style={{ fontSize:28, fontWeight:600, color:hiP>=80?C.red:hiP>=60?C.orange:hiP>=40?C.yellow:hiP>=20?C.blue:C.mute, letterSpacing:"-0.02em" }}>
              {hiP>=80?"高設定濃厚":hiP>=60?"高設定の期待大":hiP>=40?"判断保留":hiP>=20?"低設定寄り":"低設定濃厚"}
            </div>
            <div style={{ display:"flex", justifyContent:"center", gap:32, marginTop:20 }}>
              <div><div style={{ fontSize:10, color:C.sub }}>設定4以上</div><div style={{ fontSize:24, fontWeight:600, color:hiP>=60?C.accent:C.mute }}>{hiP.toFixed(1)}%</div></div>
              <div><div style={{ fontSize:10, color:C.sub }}>最有力</div><div style={{ fontSize:24, fontWeight:600, color:SC[topS] }}>設定{topS}</div></div>
              <div><div style={{ fontSize:10, color:C.sub }}>入力数</div><div style={{ fontSize:24, fontWeight:600, color:C.accent }}>{ic}</div></div>
            </div>
          </Card>

          <Card>
            <Label>設定別期待度</Label>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {SETTINGS.map(s=>{
                const p=probs[s]||0; const mx=Math.max(...SETTINGS.map(x=>probs[x]||0));
                return <div key={s} style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:36, fontSize:12, fontWeight:600, color:SC[s], textAlign:"right" }}>設定{s}</div>
                  <div style={{ flex:1, height:6, background:C.border, borderRadius:3, overflow:"hidden" }}>
                    <div style={{ width:`${mx>0?(p/mx)*100:0}%`, height:"100%", background:SC[s], borderRadius:3, transition:"width 0.4s" }}/>
                  </div>
                  <div style={{ width:44, fontSize:13, fontWeight:p===mx&&p>0?600:400, color:p===mx&&p>0?C.text:C.mute, textAlign:"right" }}>{p.toFixed(1)}%</div>
                </div>;
              })}
            </div>
          </Card>

          <Card>
            <Label>入力済みデータ</Label>
            <div style={{ fontSize:13, lineHeight:2 }}>
              {fc>0&&<div style={{ color:C.accent }}>5枚役 1/{fr.toFixed(1)}（{fc}回 / {tg}G）</div>}
              {ALL_CATS.map(cat=>{
                const items=cat.multi?sel[cat.key]:(sel[cat.key]!=="none"?[sel[cat.key]]:[]);
                return items.map(id=>{const o=cat.options.find(x=>x.id===id);return o?<div key={`${cat.key}-${id}`} style={{color:C.sub}}>{cat.title}：{o.label}</div>:null;});
              })}
              {ic===0&&<div style={{ color:C.mute }}>データを入力してください</div>}
            </div>
          </Card>
        </>}

        {/* Reset */}
        <div style={{ textAlign:"center", marginTop:12, paddingBottom:32 }}>
          <button onClick={reset} style={{ padding:"8px 20px", borderRadius:4, border:`1px solid ${C.border}`, background:"transparent", color:C.mute, fontSize:12, cursor:"pointer" }}>全データリセット</button>
        </div>
      </div>
    </div>
  );
}
