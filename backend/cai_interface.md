# 蔡美琪 - 后端接口文档（24001010120）

---

## 1. 服务健康检查

- **接口路径**：`/api/`
- **HTTP 方法**：GET
- **请求参数**：无
- **修改时间**：2026-12-03
- **响应格式**：
```json
{
  "code": 0,
  "msg": "后端服务运行正常",
  "data": { "port": 9120 }
}
```

---

## 2. MySQL 数据库连接测试

- **接口路径**：`/api/db/test`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求参数**（JSON Body，全部可选，缺省时使用 .env 中的值或默认值）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| host | string | 127.0.0.1 | MySQL 主机地址 |
| username | string | root | 数据库用户名 |
| password | string | root | 数据库密码 |
| database | string | （.env 中 DB_NAME，可留空） | 数据库名 |

- **请求示例**：
```json
{
  "host": "127.0.0.1",
  "username": "root",
  "password": "root",
  "database": ""
}
```

- **成功响应（code=0）示例**：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "ok": true,
    "version": "8.0.30",
    "now": "2026-12-03 15:50:00",
    "host": "127.0.0.1",
    "user": "root",
    "database": "(未指定，仅测试服务器)"
  }
}
```

- **失败响应（code=1）示例**：
```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost'",
  "data": null
}
```

---

## 3. 植物列表（分页）

- **接口路径**：`/api/plants`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **请求参数**（Query，全可选）：

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| category_id | int | 无 | 分类科 ID 筛选 |
| page | int | 1 | 页码 |
| size | int | 10 | 每页条数 |

- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 25,
    "page": 1,
    "size": 3,
    "list": [
      { "id": 1, "name": "紫花地丁", "category_name": "堇菜科", "leaf_shape": "披针形", "leaf_arrangement": "基生", "flower_color": "紫", "inflorescence": "单生", "life_form": "草本", "habitat": "山野路边湿润处", "image": null, "description": "..." }
    ]
  }
}
```

---

## 4. 植物详情

- **接口路径**：`/api/plants/:id`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": { "id": 1, "name": "紫花地丁", "category_name": "堇菜科", "description": "...", "habitat": "...", ... }
}
```

---

## 5. 加权特征检索（植物识别核心）

- **接口路径**：`/api/plants/search-by-features`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求参数**（JSON Body，全可选但至少传一个，否则返回空数组）：

| 字段 | 类型 | 权重 | 说明 |
|------|------|------|------|
| leaf_shape | string | 0.25 | 叶形 |
| leaf_arrangement | string | 0.20 | 叶序 |
| flower_color | string | 0.15 | 花色 |
| inflorescence | string | 0.25 | 花序 |
| life_form | string | 0.15 | 生活型 |

- **请求示例**：`{ "leaf_shape": "卵形", "leaf_arrangement": "互生" }`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "id": 7, "name": "龙葵", "score_pct": 45, "matched_features": ["leaf_shape", "leaf_arrangement"], ... },
    { "id": 10, "name": "艾蒿", "score_pct": 20, "matched_features": ["leaf_arrangement"], ... }
  ]
}
```

---

## 6. 分类列表

- **接口路径**：`/api/categories`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **响应示例**：
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "堇菜科", "parent_id": null, "sort_order": 1 }, ... ] }
```

---

## 7. 用户注册

- **接口路径**：`/api/users/register`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求参数**（JSON Body）：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 ≥ 3 位 |
| password | string | 是 | 密码 ≥ 6 位 |
| nickname | string | 否 | 昵称，默认同用户名 |

- **成功响应**：`{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "xxx", "role": "user", "token": "9", ... } }`
- **失败响应**：`{ "code": 1, "msg": "用户名已存在", "data": null }`

---

## 8. 用户登录

- **接口路径**：`/api/users/login`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求参数**：`{ "username": "admin", "password": "admin123" }`
- **成功响应**：
```json
{ "code": 0, "msg": "登录成功", "data": { "id": 1, "username": "admin", "role": "admin", "nickname": "超级管理员", "avatar": null, "token": "1" } }
```

---

## 9. 当前用户信息

- **接口路径**：`/api/users/profile`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **请求头**：`Authorization: Bearer {user_id}`
- **响应示例**：`{ "code": 0, "msg": "ok", "data": { "id": 1, "username": "admin", "role": "admin", ... } }`

---

## 10. 收藏列表

- **接口路径**：`/api/collections`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **请求头**：`Authorization: Bearer {user_id}`
- **响应示例**：`{ "code": 0, "msg": "ok", "data": [ { "coll_id": 1, "name": "紫花地丁", "category_name": "堇菜科", ... } ] }`

---

## 11. 添加收藏

- **接口路径**：`/api/collections/:plant_id`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求头**：`Authorization: Bearer {user_id}`
- **响应示例**：`{ "code": 0, "msg": "收藏成功", "data": null }`

---

## 12. 取消收藏

- **接口路径**：`/api/collections/:plant_id`
- **HTTP 方法**：DELETE
- **修改时间**：2026-12-03
- **请求头**：`Authorization: Bearer {user_id}`
- **响应示例**：`{ "code": 0, "msg": "已取消收藏", "data": null }`

---

## 13. 管理员统计

- **接口路径**：`/api/admin/stats`
- **HTTP 方法**：GET
- **修改时间**：2026-12-03
- **请求头**：`Authorization: Bearer {admin_id}`
- **响应示例**：
```json
{ "code": 0, "msg": "ok", "data": { "plants_count": 25, "categories_count": 10, "users_count": 8, "collections_count": 8 } }
```

---

## 14. 管理员 - 植物管理（CRUD）

| 接口 | 方法 | 路径 | 修改时间 |
|------|------|------|----------|
| 植物分页列表 | GET | `/api/admin/plants?page=1&size=10&search=紫` | 2026-12-03 |
| 新增植物 | POST | `/api/admin/plants` (Body: 全部字段) | 2026-12-03 |
| 更新植物 | PUT | `/api/admin/plants/:id` (Body: 要更新的字段) | 2026-12-03 |
| 删除植物 | DELETE | `/api/admin/plants/:id` | 2026-12-03 |

- 所有管理员接口请求头：`Authorization: Bearer {admin_id}`

---

## 15. 管理员 - 分类管理（CRUD）

| 接口 | 方法 | 路径 | 修改时间 |
|------|------|------|----------|
| 全量分类 | GET | `/api/admin/categories` | 2026-12-03 |
| 新增分类 | POST | `/api/admin/categories` | 2026-12-03 |
| 更新分类 | PUT | `/api/admin/categories/:id` | 2026-12-03 |
| 删除分类 | DELETE | `/api/admin/categories/:id` | 2026-12-03 |

---

## 16. 管理员 - 用户管理

| 接口 | 方法 | 路径 | 修改时间 |
|------|------|------|----------|
| 用户列表 | GET | `/api/admin/users` | 2026-12-03 |
| 更新用户 | PUT | `/api/admin/users/:id` (Body: role/nickname/avatar) | 2026-12-03 |
| 删除用户 | DELETE | `/api/admin/users/:id` | 2026-12-03 |

---

## 17. AI 视觉识别

- **接口路径**：`/api/llm/identify`
- **HTTP 方法**：POST
- **修改时间**：2026-12-03
- **请求参数**（JSON Body）：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| image_base64 | string | 是 | 图片 base64，可为完整 data:image 格式或仅 base64 数据 |

- **请求示例**：`{ "image_base64": "data:image/jpeg;base64,/9j/4AAQ..." }`
- **成功响应**：
```json
{
  "code": 0,
  "msg": "识别完成",
  "data": {
    "candidates": [
      { "name": "蒲公英", "family": "菊科", "confidence": 0.92, "features": ["叶基生莲座状", "花黄色头状"], "matched_local": true, "local_matches": [{ "id": 2, "name": "蒲公英" }] }
    ],
    "note": "春季田野常见草本"
  }
}
```
- **降级响应**（API 不可用）：`{ "code": 1, "msg": "AI 识别服务暂时不可用，请稍后重试或使用特征检索", "data": null }`
