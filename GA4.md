# PairWords の GA4 設定

測定 ID は G-QG61ZFBLDV です。telemetry.mjs から Google タグ（gtag.js）で直接送信します。二重計測を防ぐため GTM-NTRXC9HC の追加設定は不要です。GA4 管理画面で拡張計測機能と Google シグナルがオフか確認してください。自動ページビューを無効にしているため起動は pw_open で確認します。

- pw_open は launch_type のみ。通常画面の読み込み数で、再読み込みも含みます。
- pw_kids_switch は追加項目なし。通常からこどもへの選択回数で、こどもの利用人数ではありません。
- pw_start は共通項目と transition、previous_course、course_visit。pw_resume と pw_review は共通項目のみ。pw_end は共通と終了項目。
- Google タグの組み込み同意チェックを使い、同意前のタグ発火を追加条件で止めない高度な同意モードを想定します。広告タグや自動イベントを別途追加しないでください。

GA4 のカスタム定義で共通項目と transition、previous_course、course_visit、outcome はイベントスコープのディメンション、終了数値はカスタム指標に登録します。

| 対象 | 項目 |
|---|---|
| 共通 | ui_language, course_id, difficulty, play_mode, launch_type |
| 終了理由 | outcome（game_over、cleared、manual は途中採点、quit はポーズからタイトルへ） |
| 終了数値 | play_seconds, correct_count, wrong_count, timeout_count, hint_count, quick_count, recovered_count, new_count, seen_pct, independent_pct |

course_id は c と教材番号を連結（中学基礎は c31）。pw_resume はポーズから続ける操作、pw_review は正解モードを開いた回数。強制終了やブラウザを閉じた際は終了イベントが届きません。

## 探索での見方

- pw_start のイベント数を範囲・難易度・モード・PWA／ブラウザ別に比較します。
- pw_end で絞り、範囲別に seen_pct（経験済み割合）と independent_pct（直近の自力正解割合）の合計をそれぞれ終了イベント数で割ります。端末上の累積状況をプレイ単位で平均した値です。new_count は初挑戦、recovered_count は苦手から自力正解になった組数です。
- 難易度別に誤答数と時間切れ数をそれぞれプレイ合計分数で割ります。correct_count はやり直しを含み、hint_count と quick_count は誤答直後のやり直しを除きます。正解数には加算しません。

## 公開前の確認

transition は同意後に記録した直前の対象範囲との比較です。first、repeat、up、down、other、unknown に分類します。中学〜難関大、漢字、日本語語彙、韓国語の各系列内だけ上下を判定します。course_visit は対象範囲の開始回数（first、2-3、4+）です。上位への移動だけで習得とは判断できません。

Tag Assistantで同意前・拒否時に analytics_storage が denied であること、Google Analytics Cookie が新設・使用されず、独自イベントが起動とこども切替に限られることを確認します。こども画面では Google タグ自体を読み込みません。同意後は GA4 DebugView で開始、終了、正解モードを確認します。小学生範囲と対戦はプレイイベント対象外です。設定で撤回すると範囲移動の記録を削除しますが、既存 Cookie や過去の送信は削除しません。

同意前も Google への通信があり、Google 側の自動通知もあり得ます。Cookie なしの通知は GA4 で個別に表示される保証がありません。モデリングには条件があります。オフライン時の再送は行いません。公開前に対象地域での同意要件とプライバシー表示を確認してください。
