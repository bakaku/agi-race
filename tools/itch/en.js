// English text only. All functions, choice indices, prices and RNG remain shared.
{
function fill(rows,text){
 const lines=text.trim().split('\n');
 if(rows.length!==lines.length)throw Error('Locale length: '+rows.length+' / '+lines.length);
 lines.forEach((v,i)=>{let [name,txt]=v.split('|');Object.assign(rows[i],{name,txt,fl:''})})
}
fill(CARDS,`
Used Accelerators|Cluster output +25%, cluster upkeep −30%.
GPU Rentals|Each year, earn ¥2.5 per cluster.
Web Crawlers|Data output +25%.
Contract Labelers|Get 80% back on each data hub you build.
Open Community|Gain 1 progress each year. Gain increases by 0.35 per year.
Intern Program|Each new lab adds 0.25 progress.
Ethics Council|Each year, risk −6 and progress +0.4.
Safety Audit|Risk −15 now. Training speed +6%.
Seed Funding|Raise ¥80 now.
Early Customers|Each new product line refunds 75% and adds 0.15 progress.
Co-Packaged Optics|Cluster output +30%.
More Parameters|Training speed +20%, risk growth +30%.
Liquid Cooling Pods|Each new cluster cuts risk by 1.5 and refunds 30%.
Sparse Attention|Training speed and compute output +10% each.
Synthetic Data|Data output +30%.
Community Patches|Data output +30%, lab output +20%.
Open Disruption|The leading rival loses 8 progress.
Alignment Team|Risk grows 40% more slowly.
Crisis PR|After each event, risk −4 and cash +¥5.
API Platform|Product revenue +55%.
Subscriptions|Earn ¥5 per product line each year.
Series A|Raise ¥120 now. Risk +3.
Investor Relations|Raise ¥18 each year.
★ Compounding|Annual effects trigger twice. Gain 0.5 progress each year.
★ Assembly Line|Construction effects trigger twice. Building costs −20%.
★ Deal Makers|Double all future funding, including events. Raise ¥40 now.
★ In the Spotlight|After-event effects trigger twice. Each event adds 1 progress.
Scaling Laws|Training speed +3% per 4 clusters, up to +60%.
Full Stack|Compute, data and talent output +15% each.
Modular Reactors|Cluster upkeep −50%.
Mixture of Experts|Training speed +8%, all upkeep −15%.
Distillation|Product revenue +35%, training speed +5%.
Developer Tools|Training speed +1% per product line, up to +50%.
Open Foundation|Risk −20, data output +30%, training speed +5%.
Interpretability|Training speed +10%, risk growth −20%.
Public Partnership|Each year, earn ¥25 and reduce risk by 6.
Agent Products|Training speed +6%, revenue +20%.
Talent Raid|All rivals lose 4 progress. Gain a lab.
Mega Round|Raise ¥220 now. Risk +3.
Continual Training|Release bonus starts at +30% or higher. Research power +6%.
Replication|Bank 15% of each rival release as training.
Steady Releases|Rivals can no longer cut your bonus. Risk −12, research power +5%.
Launch Revenue|Each release earns 8 seconds of revenue.
Mega Cluster|Every fifth cluster grants a product line and a lab.
Data Flywheel|Data output +1.5% per product line, up to +45%.
Open Releases|Each release delays all rivals by 6s and adds 0.5 progress.
Red Team|Each release cuts risk by 5. Gain 1 progress if risk then falls below 25.
Scarcity Marketing|Charge 25% faster in time terms. Maximum bonus +10 points.
★ Showrunner|Release effects trigger twice. Each release earns 4 seconds of revenue.
Reckless Training|Research power +0.6% per risk point, up to +45%.
`)
const events=`
Best Paper|Your paper takes the top prize. How will you use the attention?|Publish a report|Recruit researchers
Going Viral|Everyone is talking about your demo.|Launch products|Open the API beta
Rival Meltdown|A rival model fails in public.|Poach talent|Win customers
Compute Grant|The government offers support.|Take cash|Cut power costs
Community Hit|A community project takes off.|Merge patches|Invite testers
A Head Start|Start training the next model ahead of schedule?|Go all in|Play it safe
Mystery Investor|An anonymous backer offers funding.|Accept|Decline
Spare Capacity|A supercomputer is idle overnight.|Book the night shift|Pass
Chip Embargo|New hardware is hard to import.|Stockpile chips|Ride it out|Try a gray market
Talent Drain|A rival makes your lead scientist an offer.|Match the salary|Let them leave
Public Hearing|Lawmakers want answers.|Cooperate|Push back
Copyright Suit|Your training data faces a legal challenge.|Settle|Fight it|Wait it out
Rival Launch|A competitor just shipped a model.|Rush an update|Stay focused
Power Shortage|The grid is under strain.|Buy green power|Ration power|Bet on recovery|Switch circuits
Follow-on Funding|Your investors offer another round.|Accept|Decline
Jailbreak|Users bypassed the safety filters.|Publish a fix|Keep it quiet|Patch the filters
Paper Leak|A draft is spreading online.|Open the research|Send a legal notice
Optics Shortage|Indium phosphide supplies have dried up.|Secure substrates|Switch to silicon
Optical Yields|Co-packaged optics are finally viable.|Reserve a factory|Keep plug-in optics
Coolant Crisis|Your coolant is out of production.|Buy stock|Use cold plates
Export Controls|Gallium and germanium exports face limits.|Reroute supplies|Wait in line
Memory Shortage|A competitor booked the latest HBM supply.|Pay a premium|Reuse older memory
Chip Packaging|Advanced packaging capacity is scarce.|Prepay for capacity|Wait in line
Two-Year Backlog|New transformers will take years to arrive.|Buy used|Pause machines
Helium Shortage|Cooling supplies are tight.|Pay a premium|Cut output
Cheap Optics|Optical module prices are falling.|Expand now|Hold off
Grid Freeze|New power connections are on hold.|Build a gas turbine|Relocate
Magnet Prices|Rare earth magnets cost more.|Pay the increase|Switch motors
Photoresist Shortage|Chip production faces delays.|Buy jointly|Wait for supplies
Solar Flare|Radiation threatens your orbital lab.|Add shielding|Trust error correction
Space Debris|Fragments are closing in.|Change orbit|Take the risk|Use the robot arm
Launch Sale|Launch prices have halved.|Book a launch|Pass
Water Ice|You found a deposit of lunar ice.|Invest in mining|Wait
Moon Dust|Dust is clogging the radiators.|Stop and clean|Keep running|Deploy a cleaner
Lunar Night|The sun will be gone for two weeks.|Use nuclear batteries|Throttle down
Dust Storm|Solar output has plummeted.|Use nuclear backup|Throttle down
Signal Delay|Remote maintenance takes too long.|Send a crew|Automate
Local Resources|The planet has what you need for fuel.|Build a refinery|Wait
Overheating|Server temperatures are climbing.|Throttle down|Rent cooling units|Inspect racks
Traffic Flood|A DDoS attack overwhelms the service.|Buy protection|Rate limit|Filter packets
Hackathon|Your venue is packed with developers.|Hire the winners|Buy a prototype|Judge the demos
Cable Cut|An anchor severed the subsea cable.|Rent a satellite link|Wait for repairs|Reconnect the fiber
Barnacles|Marine growth clogs the cooling system.|Send divers|Ignore it|Deploy a cleaner
Jellyfish Swarm|Jellyfish block the water intake.|Flush the pipes|Keep running|Clear the intake
Typhoon|A storm cuts off supply routes.|Stock up|Reduce load
Water Leak|A server pod is taking on water.|Replace the pod|Risk another year
Deep-Sea Vents|A thermal vent could power the campus.|Build a power plant|Sell survey data
Whale Migration|Sensors recorded the passing pod.|Share the data|Make a documentary
Jet Stream|Winds are pushing the airship off course.|Fire thrusters|Drift
Thunderheads|A storm blocks your route.|Fly around|Push through|Clear the clouds
`.trim().split('\n')
const mini=['Score at least 67% to save all clusters. At 34–66% lose one, below that lose two or three.','Lose up to ¥8 at low scores. Cut risk by up to 8 at high scores.','Lose up to ¥8. Score at least 80% for +1 progress.','Risk rises by up to 10. Score at least 80% for +1 progress.','Lose up to ¥8. Score at least 80% for +1 progress.','Lose up to ¥10. Cut risk by up to 5.','Earn up to ¥20 and 2 progress.','Lose up to ¥10. Score at least 80% for +1 progress.','Lose up to ¥7. Cut risk by up to 4.','Progress −1.5 to +1.5. Break even at 50%.','Lose up to ¥8. Score at least 80% for +1 progress.']
EVENTS.forEach((e,i)=>{
 const [name,txt,...opts]=events[i].split('|');if(e.opts.length!==opts.length)throw Error(name);
 e.name=name;e.txt=txt;e.opts.forEach((o,j)=>{o[0]=(o[3]?'🎮 ':'')+opts[j];if(o[3])o[1]=mini.shift()})
})
fill(PERKS,`
Angel Backer|Start each stage with an extra ¥50M.
GPU Reserve|Start with 2 extra clusters.
Alumni Network|Start with an extra lab. Lab output +10%.
Data Moat|Start with an extra data hub. Data output +10%.
Lean Ops|All upkeep −12%.
Repeat Customers|Product revenue +15%.
Clean Code|Training speed +6%.
Regulatory Ties|Start with zero risk. Risk growth −20%.
Bulk Orders|All building prices −8%.
Foresight|Choose from four strategies each year.
`)
fill(FOUNDERS,`
First-time Founder|No modifiers. A good first run.
Engineer|Training speed +15%, product revenue −15%.
Serial Founder|Start with an extra ¥80M. Labs cost 25% more.
Former Regulator|Risk growth −50%, compute output −3%.
Open Advocate|Rivals train 6% slower. Data output +20%, revenue −15%.
Launch Expert|Your bonus charges twice as fast. Revenue −10%.
`)
fill(MODS,`
Calm Year|Standard rules.
Chip Embargo|Cluster prices ×1.35.
Funding Winter|Product revenue −30%. Start with an extra ¥40M.
Open Wave|Data output +35%. Rivals train 5% faster.
Crackdown|Risk growth ×1.4. More safety cards.
Talent Rush|Lab prices −35%, talent output +10%.
Cheap Power|Cluster upkeep −45%.
AI Boom|Start with an extra ¥100M. Rivals train 6% faster.
Stormy Year|Events occur twice as often.
`)
fill(INCIDENTS,`
Data Breach|Cash −12%
Model Failure|Progress −3
Outage|Lose a product line
Regulatory Fine|Cash −10%
PR Crisis|All rivals gain 3 progress
`)
fill(NODES,`
Multimodal Model|Earn 25 seconds of revenue
Autonomous Agent|Research power +10% this stage
Self-improvement|Clear rival training and cut risk by 10
`)
fill(Object.values(LOCS),`
City Campus|A former factory on the edge of town.
Arctic Circle|Ice and hydropower cool your servers.
Low Orbit|Solar power and orbital debris.
Moon|Shield your servers from dust.
Mars|Wind and dust threaten your equipment.
Asteroid Belt|Build among the asteroids.
`)
Object.assign(TAGS,{scale:'Scale',eff:'Efficiency',open:'Open',safe:'Safety',biz:'Business'})
Object.assign(KW,{year:'Yearly',build:'On build',fund:'Funding',event:'After event',release:'On release'})
Object.entries(BLD).forEach(([k,b],i)=>Object.assign(b,{name:['Cluster','Data Hub','Lab','Product'][i],unit:'',desc:['Compute +10','Data +8','Talent +6 · Cuts risk','Revenue +¥1.1M/s · Uses 3 compute'][i]}))
function names(group,line){line.split('|').forEach((n,i)=>group[i].name=n)}
names(RIVALS,'Deep Bay|Polaris|Omega AI')
names(RIVAL_POOL,'Frontier|Helix|Stargate|Albion|Lumen|Aurora|Foxfire|Hanlight|Deep Bay|Polaris|Mirage|Ganges|Maple|Merlion')
names(CHAPTERS,'Surface|Deep Sea|Sky|Orbit|Moon|Mars')
Object.assign(CHAPTERS[0],{levels:['Garage Lab','Seed Round','Series A'],txt:'Start in a garage. Compete for chips, talent and power.',feat:'Standard rules. Watch for overheating and hackathons.'})
Object.assign(CHAPTERS[1],{levels:['Test Pod','Abyss Cluster','Ocean Network'],txt:'Cold water cuts cooling costs. Pressure makes expansion expensive.',feat:'Cluster upkeep −50%, cluster risk growth −30%. Buildings cost 15% more. Every 30s, earn 6s of revenue.'})
CHAPTERS.slice(2).forEach(c=>{c.txt=c.feat='Coming soon'})
DIFFS.splice(0,5,'Easy','Normal','Hard','Nightmare','Hell')
LEVELS.splice(0,5,'Seed Round','Series A','IPO','Global Race','Singularity')
names(TECH,'Basic Research|Seed Network|Sales Team|Safety Culture|Release Tools|Campus Kit|Intelligence|Recruiters')
TECH.forEach((t,i)=>t.txt=l=>['Power +'+3*l+'%','Starting funds +'+15*l+'%','Revenue +'+5*l+'%','Risk growth −'+8*l+'%','Max bonus +'+10*l+' points','Start with '+l+' extra hubs and labs','Strategy redraws per stage +'+l,'Choose from 4 perks'][i])
UNLOCKS.forEach((v,i)=>v.txt=['Clear stage 2','Clear stage 3','Release 8 times in a stage','Claim all 3 milestones in one stage','Win with Alignment Pioneer','Clear a chapter','Discover 5 endings'][i])
Object.assign(MG.slice,{name:'Slice',how:'Swipe through the targets.'})
Object.assign(MG.tap,{name:'Tap',how:'Tap the lit tiles.'})
Object.assign(MG.align,{name:'Align',how:'Tap as the marker enters green. Five attempts.'})
const endings=[
['Compute King','The biggest cluster got you there first.'],
['Less Is More','Your efficient lab beat the biggest spenders.'],
['Open Frontier','You shared your work. The community took it across the finish line.'],
['Alignment Pioneer','You built an AGI people can trust.'],
['Business Empire','Your products funded a breakthrough.'],
['Independent Mind','You won without taking a single strategy card.'],
['Dangerous Victory','You won with risk near the limit.'],
['Beaten to AGI','{r} reached AGI first. Try releasing before a rival cuts your bonus.'],
['Bankrupt','Cash stayed negative for a quarter. Build products earlier.'],
['Shutdown','Three crises in one stage. Build labs or choose safety cards.']]
Object.keys(ENDINGS).forEach((k,i)=>ENDINGS[k]=endings[i])
}
RIVAL_POOL.forEach((r,i)=>r.city='San Francisco|Seattle|Austin|London|Paris|Berlin|Tokyo|Seoul|Shenzhen|Beijing|Abu Dhabi|Bengaluru|Toronto|Singapore'.split('|')[i])
