# English copy fixes applied after the segment translation in build.py.
# Each entry must match exactly once (or `n` times), so a source change that breaks a fix fails the build instead of shipping mixed text.
SFXN_EN = ("const SFXN=[['rel','Release','When you press 🚀 Release'],['rrel','Rival release','When a rival releases a model'],"
 "['inc','Revenue','A \"ding\" each time cash rises a step while products earn (higher pitch at higher revenue). Also plays when you build a product line'],"
 "['build','Build','When you buy a building (each type has its own pitch; batches add a note)'],['pick','Card / Perk','When you pick a strategy card or perk'],"
 "['alert','Event','When an event appears'],['bad','Incident','When high risk causes an incident'],"
 "['combo','Combo','When a keyword effect triggers (Annual, On build, Funding, After event, On release)'],"
 "['coin','Refund','When a card refunds a price or grants cash (one-time, not income)'],"
 "['mile','Milestone','When a building count hits a milestone and output doubles'],['win','Victory','When you win a stage'],['lose','Defeat','When you lose a stage']];")

UI = [
 # sound dialog
 (None, SFXN_EN),
 ("<p>There are  ${SFXN.length}  sounds, Generated in game.  pts ▶ Preview, Toggle individual effects. </p>",
  "<p>${SFXN.length} sound effects, all synthesized in the game. Tap ▶ to preview. Use the switch on the right to turn one off.</p>"),
 # rival milestone notice (Gemini 12-22: untranslated NODE_RIVAL, "Frontier First to Autonomous Agent")
 ("note(`🏁 <span class=\"rv\">${esc(S.rv[x.r].name)} First to  ${n.name}: ${NODE_RIVAL}</span>`,'rvt',3400);addLog(S.rv[x.r].name+' First to  '+n.name+'')",
  "note(`🏁 <span class=\"rv\">${esc(S.rv[x.r].name)} reached ${n.name} first: ${NODE_RIVAL}</span>`,'rvt',3400);addLog(S.rv[x.r].name+' reached '+n.name+' first')"),
 # loss summary
 ("<p style=\"color:var(--ink)\">Run over: Reached Stage ${r.level} ${lvName(r.level)}. ${r.endless?'Best endless '+meta.bestEndless+' stages. ':'Keep your progress: Earn patents for progress (This stage  '+Math.floor(S.p)+'%, Closer finishes earn more), Visit  🔬 Tech tree to upgrade. '}</p>",
  "<p style=\"color:var(--ink)\">Run over at Stage ${r.level}: ${lvName(r.level)}. ${r.endless?'Best endless run: '+meta.bestEndless+' stages.':'Losses still earn patents based on how far you got (this stage: '+Math.floor(S.p)+'%). Spend them in the 🔬 Tech tree and try again.'}</p>"),
 # first-loss daily tip
 ('<p class="dtip">💡 想更快攒专利?试试<b>Daily</b>: 每天第一次挑战 +10 patents, First win +25. </p>',
  '<p class="dtip">💡 Want patents faster? Try the <b>Daily</b> challenge: +10 patents for your first try each day, +25 for your first win.</p>'),
 ('id="dailyb">📅 Daily</button>\'}}', 'id="dailyb">📅 Daily challenge</button>\'}}'),
 # daily dialog
 ("<p>Same start for everyone: same chapter, Founder, Perk, modifiers, Rival, same draws. Play  1 stage (~ 1.5  min), Highest score wins. Retry anytime, Best score counts. </p>",
  "<p>Everyone gets the same start today: chapter, founder, perks, modifier, rivals and draws. Play one stage (about 1.5 min) for the highest score. Retry as often as you like; your best score counts.</p>"),
 ('<span class="k" style="background:#0091ff">modifiers</span>', '<span class="k" style="background:#0091ff">Modifier</span>'),
 ("${d.perks.map(id=>PERKS.find(p=>p.id===id).txt).join('; ')}", "${d.perks.map(id=>PERKS.find(p=>p.id===id).txt.replace(/[.;]\\s*$/,'')).join('; ')}."),
 ("· Attempts ${rec.tries}  times ·", "· Attempts: ${rec.tries} ·"),
 ('<p class="note">Local scores only (No global rankings), Your scores. </p>', '<p class="note">Scores are saved on this device only. There is no global leaderboard yet.</p>'),
 # V0.4.0 visual update
 ('第三方模型的来源和许可见 More → About & credits. ', 'Third-party model sources and licenses: More → About & credits.'),
 ('<p>Effects apply to you unless marked, <span class="rv">red</span>for rivals. 边框越亮档次越高: T1 first two years, T2 Stage  3  onwards, T3 Stage  5  onwards. 小圆点是路线进度, 同路线满 3 张研发 +10%. Combine triggers with ★Corecards;  Rulecards change how you play. 金额按现在公司规模折算, 绿字是即时变化. </p>',
  '<p>Effects apply to your lab. Effects on <span class="rv">rivals</span> are red. Brighter frames are higher tiers: T1 in the first two years, T2 from Stage 3, T3 from Stage 5. Dots show path progress: three cards on one path add +10% research. Combine triggers with ★ Core cards; Rule cards change how you play. Cash amounts scale with your company, and green text shows the immediate change.</p>'),
 ('<p>Effects apply to you unless marked, <span class="rv">red</span>for rivals. Percentages show“odds”, of success. 小游戏选项约 10 s (optional), rewards scale with score. </p>',
  '<p>Effects apply to your lab. Effects on <span class="rv">rivals</span> are red. Percentages show the odds of success. Mini-games take about 10 seconds, are optional, and pay more for a better score.</p>'),
 ('《AGI Race》中的公司, 人物和事件均为虚构. ',
  'Companies, people and events in AGI Race are fictional. '),
 ('默认场景, 建筑和卡牌插画为本作原创, 由程序生成. ',
  'The default scene, buildings and card art are original and generated by code. '),
 ("title:'Stage  '+k+' '",
  "title:'Rank #'+k"),
 ("'Up to # '+k+' '",
  "'Up to #'+k"),
 ("'Overtake, now # '+k+' '",
  "'Overtake, now #'+k"),
 ("kick:BLD[k].name+' Upgrade'",
  "kick:BLD[k].name+' upgraded'"),
 ("kick:'AGI AI evolves'",
  "kick:'AGI core evolves'"),
 ("kick:'First to  '",
  "kick:'First to '"),
 ("addLog('First to  '+n.name+'')",
  "addLog('First to '+n.name)"),
 ("'Perfect release':'releases'",
  "'Perfect release':'Release'"),
]

CORE = [
 ("const NODE_RIVAL='抢到的对手本关研发速度 +6%';", "const NODE_RIVAL='they train 6% faster for the rest of this stage';"),
]

def _apply(s, rules, where):
    import re
    for old, new in rules:
        if old is None:  # replace the whole SFXN line
            m = re.findall(r'(?m)^const SFXN=\[.*\];$', s)
            if len(m) != 1: raise RuntimeError(where + ': SFXN line not found')
            s = s.replace(m[0], new); continue
        if s.count(old) != 1: raise RuntimeError(where + ': %d matches for %r' % (s.count(old), old[:80]))
        s = s.replace(old, new)
    return s

def fix_ui(s): return _apply(s, UI, 'ui')
def fix_core(s): return _apply(s, CORE, 'core')
