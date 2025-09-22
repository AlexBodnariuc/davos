import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ZAxis
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Download, RefreshCw } from "lucide-react";

// --------------------------
// Embedded scoring data (from ski_services_scoring.csv)
// --------------------------
const SCORING_DATA: any[] = [
  {"Rank": 1, "Category": "Retention", "Service": "UGC Reels Package (Client Stories)", "E1_Conversion": 4.8889, "E2_AOV": 3.8889, "E3_LTV": 4.6667, "E4_Capacity": 4.7778, "E5_Differentiation": 4.8889, "Effectiveness_Score": 4.6222, "C1_DirectCost_inv": 4.3333, "C2_Setup_inv": 4.8889, "C3_StaffTime_inv": 4.4444, "C4_PartnerRisk_inv": 4.6667, "C5_Scalability": 4.5556, "CostImpl_Score": 4.5778, "I1_NPS": 4.6667, "I2_FrictionRemoval": 4.6667, "I3_SafetyTrust": 4.4444, "I4_Inclusivity": 3.5555, "I5_WowShareability": 5.0, "ClientImpact_Score": 4.2667, "Overall_Priority": 4.4889, "Quick_Win": "Yes"},
  {"Rank": 2, "Category": "Distribution", "Service": "Concierge WhatsApp Hotline + Partner SLAs", "E1_Conversion": 4.7778, "E2_AOV": 3.5556, "E3_LTV": 4.3333, "E4_Capacity": 4.5556, "E5_Differentiation": 4.4444, "Effectiveness_Score": 4.3333, "C1_DirectCost_inv": 4.7778, "C2_Setup_inv": 4.6667, "C3_StaffTime_inv": 4.2222, "C4_PartnerRisk_inv": 4.2222, "C5_Scalability": 4.4444, "CostImpl_Score": 4.4667, "I1_NPS": 4.3333, "I2_FrictionRemoval": 4.8889, "I3_SafetyTrust": 4.6667, "I4_Inclusivity": 3.6667, "I5_WowShareability": 4.4444, "ClientImpact_Score": 4.4, "Overall_Priority": 4.4, "Quick_Win": "Yes"},
  {"Rank": 3, "Category": "Distribution", "Service": "Google Local Pack + Parsenn/Jakobshorn Landing Pages", "E1_Conversion": 4.5556, "E2_AOV": 3.7778, "E3_LTV": 4.1111, "E4_Capacity": 4.2222, "E5_Differentiation": 3.8889, "Effectiveness_Score": 4.1111, "C1_DirectCost_inv": 4.4444, "C2_Setup_inv": 4.3333, "C3_StaffTime_inv": 4.1111, "C4_PartnerRisk_inv": 4.4444, "C5_Scalability": 4.3333, "CostImpl_Score": 4.3333, "I1_NPS": 4.0, "I2_FrictionRemoval": 4.5556, "I3_SafetyTrust": 4.3333, "I4_Inclusivity": 3.4444, "I5_WowShareability": 4.0, "ClientImpact_Score": 4.0667, "Overall_Priority": 4.2, "Quick_Win": "Yes"}
];

const METRIC_COPY: Record<string,string> = {
  E1_Conversion: "How strongly this idea increases booking conversion (1–5).",
  E2_AOV: "Impact on average order value / lesson value.",
  E3_LTV: "Likelihood of repeat/word-of-mouth and lifetime value uplift.",
  E4_Capacity: "Ability to add throughput without bottlenecking ops.",
  E5_Differentiation: "Makes us stand out vs schools/platforms.",
  Effectiveness_Score: "Composite of E1–E5 (higher is better).",
  C1_DirectCost_inv: "Low direct cash outlay (higher = cheaper).",
  C2_Setup_inv: "Ease/speed to set up (higher = easier).",
  C3_StaffTime_inv: "Low ongoing founder time (higher = lighter).",
  C4_PartnerRisk_inv: "Low reliance on fragile partners (higher = safer).",
  C5_Scalability: "Scales across weeks/segments.",
  CostImpl_Score: "Composite of C1–C5 (higher = cheaper/easier).",
  I1_NPS: "Expected boost to guest satisfaction (NPS proxy).",
  I2_FrictionRemoval: "Removes booking friction & frustration.",
  I3_SafetyTrust: "Improves perceived safety & trust.",
  I4_Inclusivity: "Serves more languages/ages/abilities.",
  I5_WowShareability: "Creates memorable, shareable moments.",
  ClientImpact_Score: "Composite of I1–I5 (higher = happier guests).",
  Overall_Priority: "Weighted season priority.",
};

// --------------------------
// Services catalog CSV (50 items) — parsed at runtime
// --------------------------
export type ServiceItem = { id:number; name:string; group:string; brief:string };
const SERVICES_CSV = `id,name,group,brief
"1","2h Private Ski (AM)","Core lesson products","Prime-morning slot focused on fast progress with tailored drills on easy-to-intermediate pistes; ideal warm snow and low traffic."
"2","2h Private Ski (PM Booster)","Core lesson products","Afternoon technique tune-up to lock in morning gains or fit lessons around family plans."
"3","3h Private Ski (Video Touchpoints)","Core lesson products","Extended block with on-slope clips and quick feedback between runs for faster corrections."
"4","Full-Day Private (6h)","Core lesson products","Pacing, terrain variety, and skill layering across the day with breaks; best for visible step-ups."
"5","Private Snowboard (2h/3h)","Core lesson products","Carving, edge control, and safe progression on boarded terrain; stance and balance work."
"6","Family Private (up to 4)","Core lesson products","One coach for the whole family; rotate focus by level so everyone improves while staying together."
"7","Kids First-Timers (4–7y) @ Bolgen/Bünda","Core lesson products","Gentle slopes, games, and confidence building; short cycles, frequent breaks, parent hand-off guidance."
"8","Teens Progress Clinic","Core lesson products","Skill blocks (edge, rhythm, speed control) geared to teen pace and motivation; small accountability goals."
"9","Adult “Progress-Chaser” Session","Core lesson products","Drill-heavy coaching for ambitious adults; measurable targets (e.g., stable parallel on blue/red)."
"10","Confidence-Rebuild Session","Core lesson products","Low-pressure terrain and step-by-step exposure to beat fear after a fall or long break."
"11","Adaptive On-Piste Lesson","Core lesson products","Tailored coaching (e.g., sit-ski/three-track) with appropriate equipment and pacing on secured pistes."
"12","Corporate/WEF Express Blocks (2×2h)","Core lesson products","Tight, punctual sessions near valley stations, built for schedules; optional discrete handling."
"13","HD Video Feedback Pack","Performance add-ons & upgrades","Short clips from your runs + coach notes so you can replay and practice the exact fix later."
"14","Level Guarantee Add-on","Performance add-ons & upgrades","If we don’t reach the agreed mini-goal, you get an extra 60-minute follow-up slot at no charge (fair-use terms)."
"15","GPS Stats & Heatmap","Performance add-ons & upgrades","Track speed, distance, vertical, and line choice; get a post-lesson heatmap export (e.g., Strava)."
"16","Pro Photo Shoot On-Slope","Performance add-ons & upgrades","A creator shadows a few runs for action photos; edited selects delivered for social/family albums."
"17","Fast-Fit Gear Concierge","Performance add-ons & upgrades","We pre-book rentals in your sizes and meet you at the counter; less queuing, right fit from run one."
"18","Skip-the-Line Rental Pickup","Performance add-ons & upgrades","Reserved time window at partner shop counters to avoid peak-hour waits."
"19","Helmet + Back-Protector Bundle","Performance add-ons & upgrades","Easy safety upgrade added to your booking; picked up with your rental."
"20","Pre-Lesson Mobility Warm-up","Performance add-ons & upgrades","15-minute guided routine that reduces stiffness and improves balance from the first run."
"21","Avalanche Awareness (Theory) Micro-Class","Performance add-ons & upgrades","Classroom/on-piste briefing on signs, equipment basics, and safe-piste behavior (not a guided off-piste course)."
"22","Overnight Wax & Edge Service","Performance add-ons & upgrades","Drop your skis after the lesson; smooth, grippy, and ready for the next morning."
"23","Skipass Concierge","Performance add-ons & upgrades","We advise if you need a pass (e.g., first-timers often don’t at the start), then handle purchase/pickup."
"24","Language-Lock (Guaranteed Language Match)","Performance add-ons & upgrades","Book a coach who speaks your language; if we can’t match, you choose reschedule or upgrade."
"25","Weather-Flex Reschedule","Performance add-ons & upgrades","One free reschedule within a defined window if visibility/ice would make learning poor."
"26","Hotel Pickup/Drop","Performance add-ons & upgrades","Simple door-to-meeting-point transfer at set times; family-friendly."
"27","Named Meeting-Point Cards & Pins","Logistics & friction killers","Clear maps, photos, and pins (Bolgen/Bünda/Parsenn/Jakobshorn) plus “arrive 10–15 min early” cue."
"28","WhatsApp Confirm + Live Location","Logistics & friction killers","Day-before brief and day-of live pin so you find the coach instantly."
"29","TWINT/Apple Pay/Stripe + VAT Invoice","Logistics & friction killers","Fast payment options and correct invoicing (useful for companies)."
"30","Instant-Book Calendar + RTB Fallback","Logistics & friction killers","See real availability and confirm in one tap; request-to-book appears when slots are tight."
"31","Hotel/Apt Pickup Shuttle","Logistics & friction killers","Fixed-route micro-shuttle to valley stations at lesson start/finish times."
"32","Locker + Boot-Warmer Reservation","Logistics & friction killers","Pre-booked storage near the lifts; warm boots = nicer first runs."
"33","Parking Cheat-Sheet","Logistics & friction killers","Easiest lots for each meeting point with time estimates and height limits for SUVs/vans."
"34","Kids Friday Mini-Race + Certificates","Logistics & friction killers","End-of-week fun run with bibs, tiny podium photos, and printed certificates."
"35","First-Timer Path PDF","Logistics & friction killers","Step-by-step: where to rent, what pass to buy, where to meet, what to wear, and how the first hour works."
"36","Simple Emergency Plan Card","Logistics & friction killers","If you get separated: where to regroup, who to call, and what to do."
"37","Christmas Family Starter Bundle","Segment & season bundles","Two 2-hour privates, rental concierge, and Weather-Flex—designed for holiday crowds."
"38","WEF VIP Corporate Package","Segment & season bundles","Discreet handling, NDA on request, hotel pickup, punctual slots near valley stations, invoice/PO."
"39","Sportferien Weekender","Segment & season bundles","Fri PM + Sat AM with video pack—built for Zurich region school-holiday weekends."
"40","Easter Progress Pack","Segment & season bundles","Two afternoon boosters + overnight wax/edge + a mini photo set to wrap the season."
"41","Teen Technique Week","Segment & season bundles","Five 2-hour sessions with a friendly “race day” finish and progress sheet for parents."
"42","Adaptive Family Day","Segment & season bundles","3-hour adaptive session with equipment and caregiver briefing so the whole family can ski together."
"43","Off-piste/Freeride Day (IFMGA Partner)","Partnerships & referrals","True backcountry or high-risk terrain with a certified mountain guide; we act as the booking intermediary."
"44","Cross-Country Taster (Nordic Partner)","Partnerships & referrals","60–90 minute classic-style intro on gentle tracks; great active rest day."
"45","Sledging Night Tickets + Transfers","Partnerships & referrals","Evening sledding run setup with transport and safety brief (helmets recommended)."
"46","Spa & Recovery Tie-in","Partnerships & referrals","Partner spa passes post-lesson (sauna/steam/pool) to recover and keep everyone smiling."
"47","Personal Progress Report","Retention & community","Simple PDF recap: what you fixed, drills to repeat, and the next lesson to book."
"48","Returner Credit","Retention & community","Credit on your account if you rebook within 12 months—reduces the “should we go again?” friction."
"49","Sportferien Priority List","Retention & community","Join the alert list to get first pick of peak-week slots before they open to the public."
"50","UGC Reels Pack","Retention & community","We assemble your best clips into a short vertical reel; easy to share, great for memories and referrals."`;

function parseCSV(text:string): { headers:string[]; rows: Record<string,string>[] }{
  const rows: Record<string,string>[] = [];
  const lines = text.split(/\r?\n/).filter(l=>l.trim().length>0);
  if (!lines.length) return { headers:[], rows:[] };
  const parseLine = (line:string): string[] => {
    const out:string[] = []; let field=''; let inQuotes=false; for (let i=0;i<line.length;i++){
      const c=line[i];
      if (inQuotes){
        if (c==='"' && line[i+1]==='"'){ field+='"'; i++; }
        else if (c==='"'){ inQuotes=false; }
        else { field+=c; }
      } else {
        if (c==='"'){ inQuotes=true; }
        else if (c===','){ out.push(field); field=''; }
        else { field+=c; }
      }
    }
    out.push(field);
    return out;
  };
  const headers = parseLine(lines[0]).map(h=>h.trim());
  for (let i=1;i<lines.length;i++){
    const vals = parseLine(lines[i]);
    const rec: Record<string,string> = {};
    headers.forEach((h,idx)=> rec[h] = (vals[idx]??'').trim());
    rows.push(rec);
  }
  return { headers, rows };
}
const { rows: SERVICE_ROWS } = parseCSV(SERVICES_CSV);
const SERVICES: ServiceItem[] = SERVICE_ROWS.map(r=> ({ id: Number(r.id||'0'), name: r.name, group: r.group, brief: r.brief })).filter(s=> !!s.id && !!s.name);

// --------------------------
// Helpers
// --------------------------
const CHF = (n:number)=> new Intl.NumberFormat("en-CH", { style: "currency", currency: "CHF", maximumFractionDigits: 0 }).format(n||0);
const pct = (n:number)=> `${(n*100).toFixed(1)}%`;
function numericColumns(rows:any[]): string[]{
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return keys.filter(k=> rows.some(r=> r[k]!=='' && !Number.isNaN(Number(String(r[k]).replace('%','')))) && k!=="Service");
}

// --------------------------
// Financial assumptions
// --------------------------
const MONTHS = ["Nov-2025","Dec-2025","Jan-2026","Feb-2026","Mar-2026","Apr-2026"];
const defaultContext = MONTHS.map((m, i)=>({
  month: m,
  is_peak: [false, true, false, true, false, true][i],
  has_wef: [false,false,true,false,false,false][i],
  avg_price_per_lesson_chf: [260,300,280,320,280,300][i],
  partner_commission_pct:    [0.12,0.10,0.10,0.08,0.12,0.10][i],
}));
const lessonsPresets: Record<string, number[]> = {
  Conservative: [6, 38, 29, 68, 32, 14],
  Base:         [10,64,48,136,48,24],
  Aggressive:   [24,142,82,288,80,36],
};
const mixPresets: Record<string, {direct:number,partner:number,aggregator:number}> = {
  Conservative: { direct:0.25, partner:0.45, aggregator:0.30 },
  Base:         { direct:0.35, partner:0.40, aggregator:0.25 },
  Aggressive:   { direct:0.40, partner:0.40, aggregator:0.20 },
};
const adsPresets: Record<string, number[]> = {
  Conservative: [200,300,200,300,100,0],
  Base:         [300,700,400,900,300,100],
  Aggressive:   [600,1200,800,1800,600,300],
};
const fixedBase = { insurance:200, tools_software:50, logistics_misc:100, print_upfront:200 };
const defaultRates = { aggregator_fee_pct:0.15, direct_processing_fee_pct:0.025, instructor_payout_pct:0.46 };

function calcScenario(
  scenarioName:string,
  lessons:number[],
  mixes:{direct:number,partner:number,aggregator:number},
  context: typeof defaultContext,
  rates: typeof defaultRates,
  ads:number[],
){
  const rows = context.map((row, idx)=>{
    const lessonsTotal = lessons[idx]||0;
    let ld = Math.round(lessonsTotal * mixes.direct);
    let lp = Math.round(lessonsTotal * mixes.partner);
    let la = lessonsTotal - ld - lp;
    const price = row.avg_price_per_lesson_chf;
    const revD = ld * price, revP = lp * price, revA = la * price, revT = revD+revP+revA;
    const partnerComm = revP * row.partner_commission_pct;
    const aggrFees = revA * rates.aggregator_fee_pct;
    const payFees = revD * rates.direct_processing_fee_pct;
    const instructorPayout = revT * rates.instructor_payout_pct;
    const insurance=fixedBase.insurance, tools=fixedBase.tools_software, logistics=fixedBase.logistics_misc, print=idx===0?fixedBase.print_upfront:0, adsCHF=ads[idx]||0;
    const varCosts = partnerComm+aggrFees+payFees+instructorPayout;
    const fixedCosts = insurance+tools+logistics+print+adsCHF;
    const grossMargin = revT - varCosts;
    const ebitda = grossMargin - fixedCosts;
    return { scenario:scenarioName, month:row.month, lessons:lessonsTotal, lessons_direct:ld, lessons_partner:lp, lessons_aggregator:la,
      rev_direct_gross:revD, rev_partner_gross:revP, rev_aggregator_gross:revA, rev_total_gross:revT,
      partner_commission_cost:partnerComm, aggregator_fee_cost:aggrFees, payment_fees_direct:payFees, instructor_payout:instructorPayout,
      insurance:insurance, tools_software:tools, logistics_misc:logistics, print_upfront:print, ads:adsCHF,
      total_variable_costs:varCosts, total_fixed_costs:fixedCosts, gross_margin:grossMargin, ebitda,
      gm_margin_pct: revT>0 ? grossMargin/revT : 0, ebitda_margin_pct: revT>0 ? ebitda/revT : 0 };
  });
  let cum=0; rows.forEach(r=>{ cum += (r as any).ebitda; (r as any).cumulative_ebitda = cum; });
  const sum = rows.reduce((a:any,r:any)=>{ a.lessons_total+=r.lessons; a.revenue_total_chf+=r.rev_total_gross; a.instructor_payout_chf+=r.instructor_payout; a.partner_commissions_chf+=r.partner_commission_cost; a.aggregator_fees_chf+=r.aggregator_fee_cost; a.payment_fees_chf+=r.payment_fees_direct; a.fixed_costs_chf+=r.total_fixed_costs; a.gross_margin_chf+=r.gross_margin; a.ebitda_chf+=r.ebitda; return a;},{scenario:scenarioName,lessons_total:0,revenue_total_chf:0,instructor_payout_chf:0,partner_commissions_chf:0,aggregator_fees_chf:0,payment_fees_chf:0,fixed_costs_chf:0,gross_margin_chf:0,ebitda_chf:0});
  sum.gm_margin_pct = sum.revenue_total_chf>0 ? sum.gross_margin_chf/sum.revenue_total_chf : 0;
  sum.ebitda_margin_pct = sum.revenue_total_chf>0 ? sum.ebitda_chf/sum.revenue_total_chf : 0;
  return { rows, summary: sum };
}

// --------------------------
// Small UI helpers
// --------------------------
function NumberField({label,value,onChange,min=0,max=999999,step=1}:{label:string,value:number,onChange:(n:number)=>void,min?:number,max?:number,step?:number}){
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <Input type="number" value={value} min={min} max={max} step={step}
        onChange={(e)=>onChange(parseFloat(e.target.value || '0'))}
        className="w-28 h-8" />
    </div>
  );
}
function PctSlider({label,value,onChange}:{label:string,value:number,onChange:(n:number)=>void}){
  return (
    <div className="py-1">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{label}</span><span>{pct(value)}</span>
      </div>
      <Slider value={[value]} min={0} max={1} step={0.01} onValueChange={(v)=>onChange(v[0])} />
    </div>
  );
}

export default function App(){
  // ===== Financials state =====
  const [scenario, setScenario] = useState<"Conservative"|"Base"|"Aggressive">("Base");
  const [context, setContext] = useState(defaultContext);
  const [rates, setRates] = useState(defaultRates);
  const [mix, setMix] = useState(mixPresets["Base"]);
  const [ads, setAds] = useState(adsPresets["Base"]);
  const [lessons, setLessons] = useState(lessonsPresets["Base"]);
  const data = useMemo(()=> calcScenario(scenario, lessons, mix, context, rates, ads), [scenario, lessons, mix, context, rates, ads]);

  const rebalance = (k:"direct"|"partner"|"aggregator", val:number)=>{
    const others = ["direct","partner","aggregator"].filter(x=>x!==k) as ("direct"|"partner")[];
    const remaining = Math.max(0, 1 - val);
    const half = remaining/2;
    setMix(prev=>({ ...prev, [k]: val, [others[0]]: half, [others[1]]: half }));
  };
  const applyPreset = (name:"Conservative"|"Base"|"Aggressive")=>{ setScenario(name); setLessons(lessonsPresets[name].slice()); setMix({...mixPresets[name]}); setAds(adsPresets[name].slice()); };
  const resetAssumptions = ()=>{ setContext(defaultContext.map(x=>({...x}))); setRates({...defaultRates}); };
  const downloadCSV = ()=>{ const header = Object.keys(data.rows[0]).join(","); const body = data.rows.map((r:any)=>Object.values(r).join(",")).join("\n"); const csv = header+"\n"+body; const blob = new Blob([csv], {type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`davos_${scenario}_monthly_tracker.csv`; a.click(); };

  // ===== Scoring state (after financials) =====
  const [category, setCategory] = useState<string>('All');
  const [sortKey, setSortKey] = useState<string>('Overall_Priority');
  const filtered = useMemo(()=> SCORING_DATA.filter(d=> category==='All' ? true : d.Category===category), [category]);
  const visibleIdeas = useMemo(()=> filtered.slice().sort((a:any,b:any)=> Number(b[sortKey]||0)-Number(a[sortKey]||0)), [filtered, sortKey]);
  const categories = useMemo(()=> Array.from(new Set(filtered.map(d=> d.Category))), [filtered]);
  const categorySeries = useMemo(()=> categories.map(cat=> ({
    key: cat,
    data: filtered.filter(d=> d.Category===cat).map(d=> ({
      Effectiveness_Score: Number(d.Effectiveness_Score)||0,
      CostImpl_Score: Number(d.CostImpl_Score)||0,
      ClientImpact_Score: Number(d.ClientImpact_Score)||0,
      Service: d.Service,
      size: (Number(d.ClientImpact_Score)||0) * 20,
    }))
  })), [categories, filtered]);

  // ===== Services catalog state =====
  const [svcQuery, setSvcQuery] = useState<string>("");
  const [svcGroup, setSvcGroup] = useState<string>("All");
  const svcGroups = useMemo(()=> ['All', ...Array.from(new Set(SERVICES.map(s=>s.group)))], []);
  const filteredServices = useMemo(()=> SERVICES.filter(s=> (
    (svcGroup==='All' || s.group===svcGroup) && (
      !svcQuery || s.name.toLowerCase().includes(svcQuery.toLowerCase()) || s.brief.toLowerCase().includes(svcQuery.toLowerCase())
    )
  )), [svcQuery, svcGroup]);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const downloadServicesJSON = ()=>{ const blob = new Blob([JSON.stringify(SERVICES, null, 2)], {type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='davos_services_catalog.json'; a.click(); };
  const downloadServicesCSV = ()=>{ const header=['id','name','group','brief']; const body = SERVICES.map(s=> header.map(h=> '"'+String((s as any)[h]).replace(/\"/g,'\"\"')+'"').join(',')).join("\n"); const csv = header.join(',')+"\n"+body; const blob = new Blob([csv], {type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='davos_services_catalog.csv'; a.click(); };
  const copyBrief = async()=>{ try { await navigator.clipboard.writeText(`${selectedService?.name} — ${selectedService?.brief}`); } catch{} };

  // ===== Tiny test panel (sanity checks) =====
  const testResults = useMemo(()=>{
    const uniqueIds = new Set(SERVICES.map(s=>s.id));
    return {
      has50: SERVICES.length === 50,
      uniqueIds: uniqueIds.size === SERVICES.length,
      nonEmptyBriefs: SERVICES.every(s=> (s.brief||'').length > 10),
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Header */}
        <div className="lg:col-span-4">
          <h1 className="text-2xl md:text-3xl font-semibold">Davos Ski Agency — Interactive Financial Simulator (2025/26)</h1>
          <p className="text-sm text-muted-foreground mt-1">Tweak assumptions, channels, and lesson volumes. See revenue, costs, and EBITDA update instantly.</p>
        </div>

        {/* Controls left rail */}
        <Card className="lg:col-span-1 shadow-sm">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <Label className="font-medium">Scenario</Label>
              <Tabs value={scenario} onValueChange={(v)=>applyPreset(v as any)}>
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value="Conservative">Con</TabsTrigger>
                  <TabsTrigger value="Base">Base</TabsTrigger>
                  <TabsTrigger value="Aggressive">Agg</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-2">
              <Label className="font-medium">Channel Mix</Label>
              <PctSlider label="Direct" value={mix.direct} onChange={(v)=>rebalance("direct", v)} />
              <PctSlider label="Partner" value={mix.partner} onChange={(v)=>rebalance("partner", v)} />
              <PctSlider label="Aggregator" value={mix.aggregator} onChange={(v)=>rebalance("aggregator", v)} />
              <p className="text-xs text-muted-foreground">Mix always sums to 100%.</p>
            </div>

            <div className="space-y-2">
              <Label className="font-medium">Global Rates</Label>
              <NumberField label="Aggregator fee %" value={rates.aggregator_fee_pct} onChange={(n)=>setRates({...rates, aggregator_fee_pct:n})} step={0.005} />
              <NumberField label="Direct pay fee %" value={rates.direct_processing_fee_pct} onChange={(n)=>setRates({...rates, direct_processing_fee_pct:n})} step={0.005} />
              <NumberField label="Instructor payout %" value={rates.instructor_payout_pct} onChange={(n)=>setRates({...rates, instructor_payout_pct:n})} step={0.01} />
              <p className="text-xs text-muted-foreground">Enter as decimal (e.g., 0.46 = 46%).</p>
            </div>

            <div className="space-y-2">
              <Label className="font-medium">Monthly Assumptions</Label>
              {context.map((c, i)=> (
                <div key={c.month} className="rounded-lg border p-2">
                  <div className="text-xs font-medium mb-1">{c.month}</div>
                  <NumberField label="Avg price/lesson" value={c.avg_price_per_lesson_chf} onChange={(n)=>{ const next=[...context]; next[i]={...c, avg_price_per_lesson_chf:n}; setContext(next); }} />
                  <NumberField label="Partner commission %" value={c.partner_commission_pct} step={0.005} onChange={(n)=>{ const next=[...context]; next[i]={...c, partner_commission_pct:n}; setContext(next); }} />
                  <NumberField label="# Lessons (this month)" value={lessons[i]} onChange={(n)=>{ const next=[...lessons]; next[i]=Math.max(0,Math.round(n)); setLessons(next); }} />
                  <NumberField label="Ads budget" value={ads[i]} onChange={(n)=>{ const next=[...ads]; next[i]=Math.max(0,Math.round(n)); setAds(next); }} />
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" className="w-full" onClick={resetAssumptions}><RefreshCw className="w-4 h-4 mr-2"/>Reset</Button>
              <Button className="w-full" onClick={downloadCSV}><Download className="w-4 h-4 mr-2"/>CSV</Button>
            </div>
          </CardContent>
        </Card>

        {/* Right content */}
        <div className="lg:col-span-3 space-y-6">
          {/* KPI Cards */}
          <div className="grid md:grid-cols-4 gap-3">
            <Card className="shadow-sm"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Lessons (season)</div><div className="text-xl font-semibold">{data.summary.lessons_total}</div></CardContent></Card>
            <Card className="shadow-sm"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Revenue (season)</div><div className="text-xl font-semibold">{CHF(data.summary.revenue_total_chf)}</div></CardContent></Card>
            <Card className="shadow-sm"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Gross Margin</div><div className="text-xl font-semibold">{CHF(data.summary.gross_margin_chf)} <span className="text-xs ml-1">({pct(data.summary.gm_margin_pct)})</span></div></CardContent></Card>
            <Card className="shadow-sm"><CardContent className="p-4"><div className="text-xs text-muted-foreground">EBITDA</div><div className="text-xl font-semibold">{CHF(data.summary.ebitda_chf)} <span className="text-xs ml-1">({pct(data.summary.ebitda_margin_pct)})</span></div></CardContent></Card>
          </div>

          {/* Charts */}
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-baseline justify-between"><h3 className="font-medium">Monthly EBITDA</h3><div className="text-xs text-muted-foreground">{scenario}</div></div>
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <BarChart data={data.rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(val:any)=>CHF(val)} />
                    <Legend />
                    <Bar dataKey="ebitda" name="EBITDA" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Revenue vs Variable Costs vs Fixed Costs</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <LineChart data={data.rows}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(val:any)=>CHF(val)} />
                    <Legend />
                    <Line dataKey="rev_total_gross" name="Revenue" dot={false} />
                    <Line dataKey="total_variable_costs" name="Variable Costs" dot={false} />
                    <Line dataKey="total_fixed_costs" name="Fixed Costs" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card className="shadow-sm">
            <CardContent className="p-4 overflow-auto">
              <h3 className="font-medium mb-2">Monthly Tracker</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground">
                    <th className="py-2 pr-3">Month</th>
                    <th className="py-2 pr-3">Lessons</th>
                    <th className="py-2 pr-3">Revenue</th>
                    <th className="py-2 pr-3">Instr. payout</th>
                    <th className="py-2 pr-3">Partner comm</th>
                    <th className="py-2 pr-3">Aggr fees</th>
                    <th className="py-2 pr-3">Pay fees</th>
                    <th className="py-2 pr-3">Fixed</th>
                    <th className="py-2 pr-3">EBITDA</th>
                    <th className="py-2 pr-3">Cum EBITDA</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r:any)=> (
                    <tr key={r.month} className="border-t">
                      <td className="py-2 pr-3">{r.month}</td>
                      <td className="py-2 pr-3">{r.lessons}</td>
                      <td className="py-2 pr-3">{CHF(r.rev_total_gross)}</td>
                      <td className="py-2 pr-3">{CHF(r.instructor_payout)}</td>
                      <td className="py-2 pr-3">{CHF(r.partner_commission_cost)}</td>
                      <td className="py-2 pr-3">{CHF(r.aggregator_fee_cost)}</td>
                      <td className="py-2 pr-3">{CHF(r.payment_fees_direct)}</td>
                      <td className="py-2 pr-3">{CHF(r.total_fixed_costs)}</td>
                      <td className="py-2 pr-3 font-medium">{CHF(r.ebitda)}</td>
                      <td className="py-2 pr-3">{CHF((r as any).cumulative_ebitda)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="text-xs text-muted-foreground">
            <p>Tip: Switch presets (Conservative / Base / Aggressive), then tweak channel mix and monthly prices/lessons to match reality. Download CSV to share with partners or investors.</p>
          </div>

          {/* ====================== */}
          {/* IDEAS & SCORING (APPENDED AFTER FINANCIALS) */}
          {/* ====================== */}
          <Card className="shadow-sm border-blue-100">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Ideas Prioritization — Visual Overview</h2>
                <div className="text-xs text-muted-foreground max-w-xl">Hover tooltips explain each metric. Use filters to focus on a category and sort by what matters today.</div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2 items-center">
                <Label>Filter category:</Label>
                {['All', ...Array.from(new Set(SCORING_DATA.map(d=>d.Category)))].map(cat=> (
                  <Button key={cat} size="sm" variant={cat===category? 'default':'secondary'} onClick={()=> setCategory(cat)}>{cat}</Button>
                ))}
                <div className="ml-auto flex items-center gap-2 text-xs">
                  <Label>Sort by</Label>
                  <select className="border rounded px-2 py-1" value={sortKey} onChange={(e)=> setSortKey(e.target.value)}>
                    {['Overall_Priority','Effectiveness_Score','CostImpl_Score','ClientImpact_Score'].map(k=> <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
              </div>

              {/* Portfolio Map: Effectiveness vs Cost/Implementation; bubble size = Client Impact */}
              <div className="rounded-lg border p-3">
                <div className="font-medium mb-2">Portfolio Map — Effectiveness vs Cost/Implementation</div>
                <div className="h-72 w-full">
                  <ResponsiveContainer>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" dataKey="Effectiveness_Score" domain={[0,5]} tickCount={6} name="Effectiveness" label={{ value: 'Effectiveness ↑', position: 'insideBottom', dy: 10 }}/>
                      <YAxis type="number" dataKey="CostImpl_Score" domain={[0,5]} tickCount={6} name="Cost/Implementation" label={{ value: 'Cost/Implementation (higher = cheaper/easier) ↑', angle: -90, position: 'insideLeft' }}/>
                      <ZAxis type="number" dataKey="ClientImpact_Score" range={[40, 160]} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(val:any, name:any)=> [val, name]} />
                      <Legend />
                      {categorySeries.map(series=> (
                        <Scatter key={series.key} name={series.key} data={series.data} />
                      ))}
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-xs text-muted-foreground mt-1">Top-right & larger bubbles = higher priority (more effective, cheaper/easier to implement, bigger client impact).</div>
              </div>

              {/* Idea Cards Gallery */}
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {visibleIdeas.slice(0, 12).map((d:any)=> (
                  <Card key={d.Service} className="border hover:shadow-md transition">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="font-medium leading-tight">{d.Service}</div>
                        <div className="flex gap-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border">{d.Category}</span>
                          {String(d.Quick_Win||'').toLowerCase()==='yes' && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border">Quick Win</span>}
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="rounded border p-2" title={METRIC_COPY.Overall_Priority}><div className="text-[10px] text-muted-foreground">Priority</div><div className="font-semibold">{Number(d.Overall_Priority).toFixed(2)}</div></div>
                        <div className="rounded border p-2" title={METRIC_COPY.Effectiveness_Score}><div className="text-[10px] text-muted-foreground">Effectiveness</div><div className="font-semibold">{Number(d.Effectiveness_Score).toFixed(2)}</div></div>
                        <div className="rounded border p-2" title={METRIC_COPY.CostImpl_Score}><div className="text-[10px] text-muted-foreground">Cost/Impl</div><div className="font-semibold">{Number(d.CostImpl_Score).toFixed(2)}</div></div>
                      </div>
                      <div className="grid grid-cols-5 gap-1 text-[11px]">
                        {['E1_Conversion','E2_AOV','E3_LTV','E4_Capacity','E5_Differentiation'].map(k=> (
                          <div key={k} className="rounded border p-1 text-center" title={(METRIC_COPY as any)[k]}>{k.replace(/E\d_/, '')}: <b>{Number((d as any)[k]).toFixed(1)}</b></div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="text-xs text-muted-foreground">Showing top 12 by {sortKey}. Use filters to refine.</div>

              {/* Full Table */}
              <Card className="shadow-sm"><CardContent className="p-4 overflow-auto">
                <div className="font-medium mb-2">Full Scoring Table</div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground">
                      {Object.keys(SCORING_DATA[0]||{}).map(h=> <th key={h} className="py-2 pr-3">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleIdeas.map((r:any, i:number)=> (
                      <tr key={i} className="border-t">
                        {Object.keys(SCORING_DATA[0]||{}).map(h=> <td key={h} className="py-2 pr-3">{String(r[h])}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent></Card>
            </CardContent>
          </Card>
          {/* ====================== */}
          {/* SERVICES CATALOG (50) — searchable, filterable, details */}
          {/* ====================== */}
          <Card className="shadow-sm border-emerald-100">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold">Services Catalog</h2>
                <span className="text-xs text-muted-foreground">{SERVICES.length} items</span>
                <div className="ml-auto flex gap-2">
                  <Button size="sm" variant="secondary" onClick={downloadServicesJSON}>Export JSON</Button>
                  <Button size="sm" onClick={downloadServicesCSV}><Download className="w-4 h-4 mr-1"/>CSV</Button>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
                <Input placeholder="Search services…" className="max-w-sm" value={svcQuery} onChange={(e)=>setSvcQuery(e.target.value)} />
                <div className="flex flex-wrap gap-2 items-center">
                  {svcGroups.map(g=> (
                    <Button key={g} size="sm" variant={g===svcGroup? 'defa