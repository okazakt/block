// Device locales select a supported language. Child mode always requires a choice.
export function languageFor(saved,locales){
 if(['JP','JPこども','EN','EN-kids','KO','KO-kids'].includes(saved))return saved
 const supported={ja:'JP',en:'EN',ko:'KO'}
 return locales.map(tag=>supported[tag.split('-')[0].toLowerCase()]).find(Boolean)||'JP'
}
const names={11:'はじめて',12:'くらし',13:'うごき',14:'えいご ぜんぶ',15:'ひらがな',16:'カタカナ',21:'しょうがく きほん',22:'しょうがく はってん',31:'ちゅうがく きほん',32:'ちゅうがく ふつう',33:'ちゅうがく はってん',34:'ちゅうがく ぜんぶ'}
export function adultCourses(courses){
 return courses.filter(([id])=>![11,12,13,14,15,16].includes(id))
}
export function childCourses(courses){
 return courses.filter(([id])=>names[id]).map(([id,,keys])=>[id,names[id],keys])
}
export function reading(en,jp,readings){
 if(!readings)return jp
 if(jp==='種'&&en==='species')return 'しゅ'
 if(jp==='角'&&en==='horn')return 'つの'
 if(jp==='月'&&en==='month')return 'つき'
 return readings[jp]??jp
}
export function showReadings(deck,readings){
 const groups=new Map()
 for(const [i,v] of deck[1].entries()){
  const en=deck[0][i]
  v.label=reading(en.label,v.originalLabel,readings)
  // Both faces must be excluded when different kanji have the same reading.
  const peers=groups.get(v.label)||[]
  for(const a of [en,v])for(const b of peers){a.ban.add(b);b.ban.add(a)}
  peers.push(en,v)
  groups.set(v.label,peers)
 }
 return deck
}
export const guides={
 basic:'みずいろと ピンクの ペアを えらんで けそう！',
 early:'うえで まっている あいだも えらべるよ！',
 skip:'みぎしたの「はやく」を おすと すぐに おちるよ！',
 fade:'せいかい！ とうめいな ブロックが きえるよ！',
 glass:'せいかいすると ちかくの とうめいな ブロックが ひとつ きえるよ！',
 stone:'じかんぎれで いしに なったよ。いしと みどりに ひかる あいてを おしてね。',
 silver:'ぎんいろを けすと とうめいな ブロックが ぜんぶ きえるよ！',
 review:'ここを おして こたえを みてみよう！',
 pause:'ここで ひとやすみ。てんすうを のこすなら「おわって けっかへ」を おしてね。'
}
export const labels={
 '戻る':'もどる',
 '閉じる':'とじる',
 'タイトルへ':'タイトルへ',
 '一時停止':'ひとやすみ',
 '終了して結果へ':'おわって けっかへ',
 'ここで終了しますか？':'ここで おわる？',
 '遊び方':'あそびかた',
 '学習履歴':'きろく',
 '学習分析':'ぶんせき',
 '学習履歴へ':'きろくへ',
 '学習分析へ':'ぶんせきへ',
 '再挑戦':'もういちど',
 '正解モード':'こたえあわせ',
 'プレイ結果':'けっか',
 '設定':'せってい',
 '難易度':'むずかしさ',
 '学習範囲':'なにであそぶ？',
 '対戦形式':'あそびかた',
 'ふたり対戦':'ふたり',
 '交代を再開':'こうたいする',
 '先攻から開始':'はじめる',
 'もう一度対戦':'もういちど',
 '先攻の正解モード':'さきのひとのこたえ',
 '後攻の正解モード':'あとのひとのこたえ',
 '5分間':'5ふん',
 '10分間':'10ぷん',
 'ビギナー':'はじめて','イージー':'かんたん',
 'ノーマル':'ふつう',
 'ハード':'むずかしい',
 '時間切れ':'じかんぎれ',
 '誤答':'まちがい',
 'ヒント後':'ヒントあり',
 '即答':'すぐせいかい',
 '通常正解':'せいかい',
 '正解済み':'せいかい',
 '未回答':'まだ',
 'ヒント後正解':'ヒントあり',
 '新規単語':'はじめて',
 '正解':'せいかい',
 '教材を準備中':'じゅんびちゅう',
 '得点':'てんすう',
 '回答数':'こたえたかず',
 '最新へ ›':'いまへ ›',
 '全モード':'ぜんモード',
 '全難易度':'むずかしさ',
 '全学習範囲':'ぜんぶのはんい',
 '時間切れになった単語':'じかんぎれ',
 '間違えた単語':'まちがえたもの',
 '時間がかかった単語':'ヒントあり',
 'すべて':'ぜんぶ',
 '全期間の最高得点':'いままでの さいこうてん',
 '全期間の最高コンボ':'さいこうコンボ',
 '日':'ひ',
 '週':'しゅう',
 '月':'つき',
 'プレイ時間':'あそんだじかん'
}
