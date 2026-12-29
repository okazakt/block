// EN course IDs are independent of the Japanese school curriculum.
// English UI strings are never applied to learner content.
export const englishCourses=[
 [101,'Hiragana','NH'],[102,'Katakana','NK'],
 [103,'Picture Hiragana','K1'],[104,'Picture Katakana','K2'],
 [111,'Kanji 1','NC1'],[112,'Kanji 2','NC2'],[113,'Kanji 3','NC3'],[114,'Kanji 4','NC4'],
 [115,'All Kanji','NC1 NC2 NC3 NC4'],
 [121,'Beginner 1','NV1'],[122,'Beginner 2','NV2'],[123,'Intermediate','NV3'],
 [124,'Advanced','NV4'],[125,'Expert','NV5'],[126,'All Vocabulary','NV1 NV2 NV3 NV4 NV5']
]
export const kidsOnly=[
 [105,'English Words','NE'],
 [106,'Animals','NA'],[107,'Food','NF'],[108,'Daily Life','ND'],
 [109,'Actions','NX'],[110,'Colors & Numbers','NZ'],[116,'All Words','NA NF ND NX NZ'],
 [117,'First Kanji','NS'],[118,'Kanji Words','NW']
]
export const kidsCourses=[kidsOnly[0],...englishCourses.slice(0,4),...kidsOnly.slice(1)]
export const isKanji=id=>id>=111&&id<=118&&id!==116
export const guidedKana=id=>id===101||id===102
export function courseHint(id){
 if(guidedKana(id))return 'Read the sound and find its match! 🐶 inu → '+(id===101?'いぬ':'イヌ')
 if(id===105)return 'Find the English word for the picture! 🐶 → dog'
 if(id<=104)return 'Match the picture to its Japanese name.'
 if(isKanji(id))return id===117?'Find the reading! 犬 → いぬ':'Match the kanji to its reading. 学校 → がっこう'
 if(id<120)return 'Find the Japanese word! '+({106:'dog → いぬ',108:'chair → いす',109:'run → はしる',110:'red → あか'}[id]||'apple → りんご')
 return 'Match the meaning. Read the small kana below the word.'
}
export const kidsHelp=`<p>Tap a blue tile and its pink friend!</p>
<p>Korean · Match 개 with 🐶 gae, then 🐶, then dog!</p>
<p>🐶 ↔ dog · Learn English words.</p>
<p>🐶 inu ↔ いぬ or イヌ · Say the sound. Then try pictures alone!</p>
<p>dog ↔ いぬ · Learn Japanese words.</p>
<p>犬 ↔ いぬ · Read kanji.</p>
<p>Tap again to let go. Tap SKIP to drop a tile. Tap a gray tile to see its match!</p>`
export const help=`<p><b>Korean</b> · Choose Korean in Course. Match 개 with 🐶 gae in Hangul Basics, 🐶 in Hangul Practice, or dog in vocabulary courses.</p>
<p><b>Hiragana &amp; Katakana</b><br>Read the Latin letters with the picture. Match the sound in kana. A bar marks a long vowel, as in zō.</p>
<p>🐶 inu → いぬ or イヌ</p>
<p><b>Picture courses</b> · Pair an emoji with its Japanese name or a sound it suggests.</p>
<p><b>Kanji</b> · Match a word to its reading, like 宿題 and しゅくだい.</p>
<p><b>Vocabulary</b> · Match meanings, like apple and りんご. Small kana show how to read the Japanese word. Levels are estimates.</p>
<h3>How to play</h3><ol><li>Tap a blue tile and a red tile in either order. Tap again to deselect. You can match a waiting or falling tile too.</li>
<li>SKIP drops the waiting tile. Matching early earns more points. Each consecutive match adds 10 more bonus points. A mistake or timeout resets the streak.</li>
<li>Tap a gray stone, then its highlighted partner to turn both into glass. Matches clear nearby glass. Silver pairs clear all glass.</li>
<li>The red line warns you when space is low. The game ends when the waiting tile cannot drop. In timed games, last until the timer runs out.</li>
<li>Pause to save or finish. In Endless, change the speed while paused. Other modes speed up every 10 matches.</li></ol>`
export const guides={
 early:'You can match the waiting tile before it drops.',
 skip:'Tap SKIP to drop the next tile now.',
 fade:'Nice! You cleared a glass tile.',
 glass:'Match a pair to clear nearby glass.',
 stone:'Time’s up! Tap a stone, then its green partner to turn both into glass.',
 silver:'Match the silver pair to clear all glass!',
 review:'Tap this tile to check its match.',
 pause:'Tap Pause for a break. Choose Finish to save your score.'
}
export const labels={
 'ことば / Language':'Language','戻る':'Back','閉じる':'Close','タイトルへ':'Home','一時停止':'Paused','終了して結果へ':'Finish','ここで終了しますか？':'Finish now?','遊び方':'How to play','学習履歴':'History','学習分析':'Stats','学習履歴へ':'History','学習分析へ':'Stats','再挑戦':'Play again','正解モード':'Review','プレイ結果':'Results','設定':'Settings','難易度':'Difficulty','学習範囲':'Course','モード':'Mode','対戦形式':'Match','ふたり対戦':'Two players','交代を再開':'Continue','先攻から開始':'Start','もう一度対戦':'Rematch','先攻の正解モード':'Review P1','後攻の正解モード':'Review P2','5分間':'5 minutes','10分間':'10 minutes','ビギナー':'Beginner','イージー':'Easy','ノーマル':'Normal','ハード':'Hard','サバイバル':'Survival','エンドレス':'Endless','5ラウンド':'5 rounds','時間切れ':'Timeout','誤答':'Wrong','ヒント後':'Hinted','即答':'Early','通常正解':'Normal','正解済み':'Correct','未回答':'Unseen','ヒント後正解':'Hinted','新規単語':'New','正解':'Correct','教材を準備中':'Loading course','得点':'Score','回答数':'Answers','最新へ ›':'Latest ›','全モード':'Modes','全難易度':'Difficulty','全学習範囲':'Courses','時間切れになった単語':'Timed out','間違えた単語':'Mistakes','時間がかかった単語':'With hints','すべて':'All','全期間の最高得点':'Best score ever','全期間の最高コンボ':'Best combo ever','日':'Day','週':'Week','月':'Month','プレイ時間':'Time','ゲームオーバー':'Game over','つづける':'Resume',
 '学習データ':'Study data','設定に戻る':'Settings','設定へ':'Settings','バックアップ':'Backup','復元の確認':'Restore backup?','キャンセル':'Cancel','置き換えて復元':'Replace & restore','復元しました':'Restored','教材を読み込めません':'Course unavailable','再試行':'Retry','中断データを開けません':'Cannot resume','中断データを削除しますか？':'Discard saved game?','削除して戻る':'Discard','再読み込み':'Reload','学習記録を開けません':'Storage unavailable','交代を一時停止':'Paused',
 '選択期間のプレイ時間':'Time played','平均得点':'Average','最高得点':'Best score','最高コンボ':'Best combo','出題数':'Attempts','累計回答ペア':'Pairs tried to date','点':' pts','組':' pairs','回':'','分':'min','時間':'hr','回/組':'no.','連続':'streak'
}
export function advice(ok,ng,hints,timeouts,improved){
 if(improved)return 'You solved '+improved+' previously tricky '+(improved===1?'pair':'pairs')+' without hints. Keep going!'
 if(!ok)return 'Try Review to see which tiles go together.'
 if(ng>ok/2)return 'Try a slower difficulty or an earlier course.'
 if(timeouts>ok/4)return 'Review the timed-out words and try a slower speed.'
 if(hints>ok/3)return 'Practice the hinted pairs again before moving on.'
 if(ok>=20&&!ng)return 'Great run! Try a harder course or a faster pace.'
 return 'Keep practicing this course to recognize more pairs at a glance.'
}
