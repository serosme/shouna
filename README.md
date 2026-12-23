# shouna

个人收纳与记账应用。在一个网页中分类整理书签、管理文件和记录日常支出。

## 本地开发

将 [.env.example](.env.example) 复制为 `.env`，设置应用密钥和登录密码。

```bash
pnpm install
pnpm dev
```

## 部署

核对 [Wrangler 配置](wrangler.jsonc) 中的资源绑定，并在 Cloudflare 配置运行时变量。`pnpm backup` 将远程 D1 数据库导出到 `db.sql`。`pnpm deploy` 构建并发布 Worker，随后迁移远程数据库。
