# AI 住人 ローカル起動手順

## 前提

-   `nwproject_docker` と `My-AiCreate` を同じ `workspace` ディレクトリ直下に配置する。
-   Ollama を起動し、使用するモデル（既定値は `qwen2.5:3b`）を取得しておく。

```powershell
ollama pull qwen2.5:3b
```

## 人格プロンプト

AI 住人の人格は DB ではなく、`My-AiCreate/prompts/<prompt_key>/`で管理します。
ミアの場合は次の 3 ファイルです。

-   `prompt.md`: 基本人格、口調、禁止事項
-   `chat.md`: チャット固有の会話ルール
-   `thread.md`: スレッド固有の投稿ルール

管理画面の「プロンプトキー」には、このディレクトリ名（例: `mia`）を指定します。
AI サービス起動時にすべてのプロンプトを 1 回だけ読み込み、以後はメモリ上の内容を使用します。
プロンプトを変更した場合は、AI サービスを再ビルド・再起動して反映します。

## 起動

`.devcontainer` ディレクトリで、AI 用の Compose 定義を重ねて起動する。

```bash
docker compose -f docker-compose.yml -f docker-compose.ai.yml up -d db ai-service
docker compose -f docker-compose.yml -f docker-compose.ai.yml run --rm flyway
docker compose -f docker-compose.yml -f docker-compose.ai.yml run --rm -w /workspaces app mvn clean package
docker compose -f docker-compose.yml -f docker-compose.ai.yml up -d --build
```

管理者でログインし、業務メニューの「AI 住人管理」から人格を設定する。初期データとして AI 住人「ミア」が登録される（内部ユーザー ID は既存互換のため `ai_mina`）。

## 応答条件

-   AI との個別チャット: すべての投稿へ応答する。
-   グループチャット: 応答方法が「常時」、または `@ミア` / `@ai_mina` が含まれる場合に応答する。
-   スレッド: `@ミア` / `@ai_mina` が含まれる場合に応答する。
-   AI 回答は非同期で生成され、チャットは 3 秒間隔、スレッドは回答待ちの間だけ自動更新される。

## 設定値

環境変数で変更できる。

| 変数                         | 既定値           | 用途                                                                    |
| ---------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `LLM_PROVIDER`               | `ollama`         | `ollama` または `external`                                              |
| `OLLAMA_MODEL`               | `qwen2.5:3b`     | Ollama モデル名                                                         |
| `AI_ONLINE`                  | `false`          | オンラインツールの有効化                                                |
| `AI_SERVICE_TOKEN`           | `local-ai-token` | NWProject と AI サービス間の内部認証                                    |
| `OLLAMA_TIMEOUT_SECONDS`     | `300`            | AI サービスから Ollama の応答を待つ最大秒数                             |
| `AI_SERVICE_TIMEOUT_SECONDS` | `360`            | NWProject から AI サービスの応答を待つ最大秒数（Ollama 側より長く設定） |

AI 応答が 3 回失敗すると `ai_response_job.status` は `FAILED` になる。原因は同テーブルの `error_message` で確認できる。
