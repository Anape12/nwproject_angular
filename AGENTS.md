# NW Project Angular の作業ルール

作業を始める前に必ず `docs/pronpt/Skills.md` を読むこと。

ソースの修正・レビューを行う場合は、あわせて
`docs\pronpt\SourceReview.md` を読むこと。

## 基本方針

-   既存のユーザー変更を上書き・破棄しない。
-   修正後は変更内容に応じたビルドまたはテストを実行する。
-   Angular 資産は `frontend/src`、画面起動用 HTML は `frontend/pages` に置く。
-   フロントエンドのみの変更を Tomcat へ反映する場合は、
    `npm run build:frontend` の後に `.\mvnw.cmd war:exploded` を実行する。
-   生年月日を扱う変更では `docs/birthday-encryption.md` を確認する。
