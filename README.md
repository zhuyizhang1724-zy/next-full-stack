# next-full-stack

通过 drizzle-kit 查看本地数据库表和字段信息，有三种常用方式：

---

### 方式一：`drizzle-kit introspect`（推荐）

从数据库反向拉取结构，生成 TypeScript schema 文件来查看：

```bash
npx drizzle-kit introspect --config=drizzle.config.ts
```

执行后会生成：
- `drizzle/schema.ts` — 表和字段的 TypeScript 定义
- `drizzle/relations.ts` — 表关系定义
- `drizzle/0000_xxx.sql` — 对应的 SQL

刚才在你项目里执行后，生成的 [drizzle/schema.ts](file:///Users/zhangzhuyi/Downloads/AI/next-full-stack/drizzle/schema.ts) 内容如下：

```typescript
export const users = pgTable("users", {
	userId: serial("user_id").primaryKey().notNull(),
	name: varchar({ length: 50 }).notNull(),
});
```

---

### 方式二：`drizzle-kit studio`（可视化）

启动 Web 图形界面，直接在浏览器里查看表结构、字段类型和数据：

```bash
npx drizzle-kit studio --config=drizzle.config.ts
```

然后打开 [http://localhost:4983](http://localhost:4983)，界面里可以：
- 查看所有表和字段
- 看到字段类型、是否可空、默认值
- 浏览表中的实际数据
- 查看索引和外键

---

### 方式三：直接 SQL 查询（不依赖 drizzle-kit）

如果需要快速在终端确认，直接用 SQL 查系统表：

```sql
-- 查看所有表
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- 查看某张表的字段详情
SELECT column_name, data_type, character_maximum_length, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'users';
```

或者用 `psql` 的快捷命令：
```bash
psql -U postgres -d image-sass -c "\d users"
```

---

**总结：**
- 想拿到代码化的结构定义 → 用 `introspect`
- 想图形化浏览表和数据 → 用 `studio`
- 想快速终端确认 → 用 SQL 或 `psql \d`