山川高史 公式サイト：整合性修正版

編集ツール：edit-live.html、edit-history.html、edit-blog.html、edit-music.html
LIVEとHISTORYは data.js のみを読み書きします。BLOGは blog/posts.js、MUSICは music/albums.js に分離しており、互いのデータを上書きしません。
Date/Timeは自由記述です。Event/Place/Stage withは「表示名|URL」または「表示名」だけを入力できます。カンマ・改行・読点・セミコロンで複数指定できます。
エディタの「保存」はファイルをダウンロードするだけです。GitHubに同名ファイルをアップロードして置き換えてください。
写真はblog/images、音源はmusic/audioに保存してアップロードしてください。ファイル自体の削除は手動で行ってください。
GoogleスプレッドシートのCSV連携はLIVEとHISTORYで引き続き利用できます。シートを設定している場合はシートの値が優先されます。CSVの列は date,time,eventLinks,placeLinks,withLinks,memo（LIVE）、date,event,place,links,songs,with,withLinks（HISTORY）です。
このZIPはサイト一式です。アップロード前に現在のGitHubリポジトリをバックアップし、既存の本番データを必要に応じて新しいファイルへ移してください。サンプルデータをそのまま上書きすると公開内容が変わります。
