# JAZZ ATLAS（仮称）

ジャズを探すための、個人用のWebアプリ。主にスマホで使う。HTML・CSS・JavaScriptだけで動き、サーバーの処理はない。
公開先は https://tadanakamura-alt.github.io/jazz-atlas/ で、`main` の直下がそのままGitHub Pagesに出る。**このリポジトリは公開なので、個人情報、鍵、他のサイトの文章の写しを入れない。**

## 守ること
- 架空のアルバム、曲、参加ミュージシャンを作らない。共演、師弟、影響の関係は事実に基づいて扱い、典拠を確認できるようにする。
- 実際の人のつながりと「音楽性が似ている」という評価を区別する。確認した事実と、AIによる解釈も区別する。
- Qobuzでの配信の有無は、確認できていなければ断定しない。Qobuzから大量に情報を集めない。
- 画像は、自由に使えるもの（Wikimedia Commonsなど。`img/` に縮小して置き、作者と条件を書く）、Cover Art Archive、Apple Musicのジャケット（リンクつき）、店のサイト自身の紹介用画像、本人から渡された本の表紙の写真や画面の画像（`img/bk-*.webp`。表紙だけを小さく切り取り、位置情報などは残さない）だけを使う。映画サイトなどの画像は使わない。
- 読み込みを遅くしない。画像は小さいwebpと遅延読み込みにする。
- 画面の言葉は、ふつうの日本語の「です・ます」にする。「地層」「旅」「断面」のような比喩の用語は、わかりづらいと指摘されたので使わない。
- 元々の狙いは、共演者だけでなく「近いアーティスト」（方向性が似ている人、同じ層に人気の人）を探せること。
- 自分用のWebアプリのまま育てる。端末間の同期とアプリストアへの公開は選ばれなかった。

## ファイル
- `app.js`：画面と画面の切り替え（`#home` `#find` `#wall` `#tours` `#read` `#terms` `#cut` など）。`live.js`：MusicBrainzなどからその場で取得（1秒に1回以下、端末に30日保存）。`sw.js`：オフライン対応。
- `content.js` `content2.js`（解説つき115枚。`content2.js` は定番の73枚）、`features.js` `features2.js` `features3.js` `features4.js` `features5.js`（特集。`g:1` はジャケットの一覧つき、`bk` は本棚の本へのボタン。本の側は `read.js` の `f` に特集の `id`）、`read.js`（読み物と本）、`episodes.js`、`media.js`（画像の一覧）、`qobuz.js`：直接編集する。
- `tvlink.js`：豆知識（`read.js` の `TRIVIA`）の「この話の音楽」。`work/data/tv/` の `list.txt` を直し、そこで `mb.py`（番号と、曲がその盤に入っているかの照合）、`build.py`。照合の手直しは `fix.json`、Qobuzの番号は `qobuz.json`（`qobuz.js` にも同じものを足す）。豆知識の題名がつなぎ目なので、題名を変えたら `build.py` をやり直す。新しい人は `read.js` の `ID` に番号を足す。種類「噂と伝説」は、「〜という話があります」のように確かでないことを本文に書き、わかっている反証も添える。
- `terms.js`：用語集（`#terms`、`#terms-id` でその言葉を開く）。直接編集する。形は冒頭の説明のとおり。聴きどころは典拠で確かめたものだけにする。タブの名前は、幅が足りないので「用語」にしている。
- `find.js`：「探す」（`#find`）の、アプリの中の記事の検索。一覧は、読み込んだデータから端末の中で作るので、記事を足しても直さなくてよい（データの種類を増やしたときだけ `build` に足す）。話し言葉の余分なところは `clean`、別の呼び方は `AL`。声の入力は `app.js` の `vGo`（ブラウザーの機能。使えない端末では、キーボードのマイクを案内する）。検索からは `#read-番号` `#films-番号` `#spots-番号` `#shops-番号` で、その記事へ直接移る。番号は並び順なので、よそに控えない。
- `eraart.js`：「時代」の詳しいページの帯のイラスト。`eras.js` の `id` ごとに1つ。項目を足したら絵も足す。
- `insts.js`（楽器ごとの代表的な人と代表作。`#wall-inst` と `#wall-piano` など）：`work/data/inst/list.txt` を直し、そこで `mb.py`（盤の番号の照合）、`wp.py`（担当楽器の確認）、`build.py`。照合の手直しは `fix.json`（`@名前` は人の番号、`"x"` は載せない）。年は発売年で、`build.py` が食い違いを出し、`yr.py` で英語版Wikipediaと見比べる。帯のイラストは `instart.js`。
- `qobuz.js` の番号は、Qobuzに直接問い合わせず、MusicBrainzに載っているQobuzへのリンク（`ws/2/url?query=targetid:… AND url:*qobuz*`）と、Web検索に出る公開ページの名前から集める。同名の別人に注意する。アルバムを直接開くのは、`QOK` に入っている番号だけ（日本のページがあるか、2か国以上のページで見つかったもの。本人が開けたと確かめたもの）。ほかは日本のQobuzの検索結果をWebで開く。`QOK` は `work/` で `python tools/qok.py`。見つかった国は `data/qobuz_area.json`、本人の報告は `data/qobuz_open.txt` と `data/qobuz_ng.txt` に足す。端末では、Qobuzから戻ったときに開けたかを盤ごとに1回だけ聞き、開けなかった盤は検索結果に切り替える（`app.js` の `qask` `qfail`。一覧は履歴の下に出る）。
- `features4.js`：「ジャケットを楽しむ」の6本。担当者を典拠で確かめられ、Cover Art Archiveに画像がある盤だけを載せる。`g:1` の特集は、ジャケットからQobuzへ直接飛べる。
- `features5.js`：生演奏の特集。`v` は「元の曲・Nujabes・生演奏」の聴き比べの段、`yt` はYouTubeのボタン、`sv` は配信のリンク、`l` は合わせて見る特集。`luvsic` へのライブのボタンもここで足す。もとの曲は、典拠で確かめたものだけ書く。YouTubeの動画は埋め込まず、縮小画像も使わない。
- `nujabes.js`：Nujabesの年表（`#t-nujabes`）。項目の形は冒頭の説明のとおり。`features5.js` のあとに読み込む。資料で日付が食い違うものは `n` に書く。ライブは告知で確かめた日付と会場だけを載せる。2027年1〜2月の公演は、終わったら `next:1` を消して文を直す。最後の「関わりの深い人たち」は `NUJ.pp`。
- `discs.js`：一人の作品を種類ごとに並べる案内（いまはキース・ジャレットの `#t-jarrett` だけ）。全作品ではなく、代表的なものだけを載せる（そういう希望）。Qobuzのページへ直接飛べる盤を優先し、`k` に編成と、ライブかスタジオかを書く。形は冒頭の説明のとおり。`dl:1` が目印で、`first` は「はじめの1枚」に出す盤の番号の先頭8文字、`ja` は参加者の日本語の名前。`features5.js` のあと、`app.js` より前に読み込む。盤の番号はMusicBrainz、録音の日付と編成は英語版Wikipediaで確かめる。
- 「年代」（`#wall-year`、`app.js` の `YA`）：年代別には、時代・楽器・レーベルのページの盤と、解説つきの盤だけを出す。人でしぼり込んだときは、特集、豆知識、本棚、`discs.js` で紹介している盤も出す。
- 「イベント」（`app.js` の `events`）：公演の一覧は持たず、「今日ジャズ」（kyoujazz.com、表示名は毎日ジャズ）、イープラス、ジャズ資料館を、場所や日付、名前を入れた形でその都度開く（一覧をアプリに書いておく形は、古くなるのでやめた）。CORSがないので、アプリの中には取り込めない。
- 「今日の1枚」（`app.js` の `dPick` `dWhy`）：解説つきの盤から日替わりで選ぶ。端末の `jazz-atlas-day` に、日付、出した盤、お気に入りに近い人を控える。理由は、確かめたつながりとListenBrainzの記録だけで書く。下に「今週の1枚」（`WEEK`。月曜に替わる）と、7日分の「最近の今日の1枚」を小さく出す。今週の1枚は、残してほしいという希望があるので消さない。
- 本棚（`read.js` の `BOOKS`）の `m` に、その本の音楽を `tvlink.js` と同じ形で書くと、ジャケットとQobuzのボタンが出る。
- 本棚の表紙は、Googleブックス（`COVERS`）、渡された写真（`COVPIC` と `img/bk-番号.webp`）の2通り。どちらもなければ題名だけが出る。
- `spots.js` `films.js`：`work/data/spots/` の `live.txt` `shops.txt` `films.txt` `films2.txt` を直し、そこで `python gen.py`。
- `eras.js`（種類`s`、JAZZ×○○`x`、レーベル`l`）：`work/data/eras/list.txt` を直し、そこで `mb.py`（番号の照合）、`wk.py`（ジャンルの確認）、`build.py`。照合の手直しは `fix.json`、発売年は `year.json`。載せるのは、実在とジャンルの組み合わせを典拠で確かめたものだけ。
- `data.js`：`work/` で `node tools/build.mjs`。盤を足すときは、`data/seeds.json` に書き、`python tools/fetch_mb.py data/seeds.json data/raw`、`python tools/fetch_wp.py data/seeds.json data/wp`、`node tools/build.mjs`、`python tools/people_ids.py`、もう一度 `node tools/build.mjs`。`data/wp/` は公開しないので、手元にない盤は前の `data.js` の照合結果を引き継ぐ。発売年が違うときは `content2.js` の `yr`、レーベルが再発の会社になるときは `data/labels.json` で直す。同名の別人が2枚以上に出るときは「Sam Jones（ベーシスト）」のように分ける。`songs.js`：`work/` で `python tools/songs_pack.py`。
- 映画の配信先は入れ替わりが早いので、データに書かない。JustWatchなどの検索を開くリンク（`app.js` の `fVod`）だけを置く。
- `media.js` を作った `media*.py` は記録として置いてある。元の画像がないので、そのままでは動かない。

## 公開の手順
1. 変えたら `index.html` の `?v=番号` を全部同じ新しい番号に上げる（上げないと端末に古いファイルが残る）。いまはv57。
2. `node --check` と、幅375pxでの表示（横にはみ出さない、エラーが出ない）を確かめる。確認は `python -m http.server` で開く。
3. `main` に入れて、公開中のファイルが同じになったか確かめる。

人数と枚数は `node work/tools/count.mjs` で数えられる。

## つまずいた点
- MusicBrainzは503、Wikipediaは429をよく返す。まとめて1回で取り、間をあける。アルバムと人の番号はWikidataから取ると速い（`wd.py`）。
- Qobuzは、アメリカ向けのページ（`us-en`）しか見つからない盤だと、日本では待ち状態のまま開かないことがある（Five Deezの『Koolmotor』）。そのときは番号を入れず、検索の画面にする。同じ盤でも版ごとに番号がちがい、国によって開ける版がちがう（『Saxophone Colossus』で起きた）。複数の国のページで見つかる番号を選ぶ。数字だけの番号のほうが、広い国で見つかることが多い。
- MusicBrainzの発売年は、録音年や再発の年のことがある。
- 店は、2026年以降の予定や記事を確認できたものだけ「確認済み」にする。ほかは自動で「営業は要確認」と出る。
- jazz.co.jp は自動の取得を断る。くり返さない。
- タワーレコード福岡パルコ店は、2027年2月末の閉店と4月の移転の予定があるため載せていない。移転後に見直す。
