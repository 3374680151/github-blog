---
title: 用 MCP 描述一个库存查询工具
shortTitle: MCP 工具定义
category: AI 工程
tags: [Agent, MCP, JSON Schema]
date: 2026-11-26
series: AI Agent 开发
chapter: 2
description: 对照 tools/list 与 tools/call 的消息，读懂工具名称、参数约束和返回值。
---

上一章把商品编号交给了一个 Python 函数。现在换一个客户端，怎样才能让它知道函数叫什么、应该传哪些字段？这里沿用库存查询场景，查看 MCP 2025-06-18 版本的一次交互。

## 发现工具

在客户端和服务端完成初始化，且服务端声明了工具能力后，客户端发出 `tools/list` 请求。下面是响应中 `result.tools` 数组里的一个工具定义。

```json
{
  "name": "get_stock",
  "description": "按商品编号查询可用库存",
  "inputSchema": {
    "type": "object",
    "properties": {
      "sku": { "type": "string", "minLength": 1 }
    },
    "required": ["sku"],
    "additionalProperties": false
  }
}
```

这个定义告诉客户端，商品编号不能为空字符串，且不接受额外字段。商品是否真实存在，仍然需要执行查询才能知道。

## 发起工具调用

选好工具后，客户端通过 `tools/call` 传入工具名和参数。下面是一条完整的 JSON-RPC 请求消息。

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "get_stock",
    "arguments": { "sku": "KB-WHITE" }
  }
}
```

## 从响应中提取结果

服务端使用相同的请求 ID 返回结果。下例同时给出了文本与结构化数据。客户端可以直接读取 `result.structuredContent.available`，无需从自然语言中解析数字。

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "result": {
    "content": [{ "type": "text", "text": "{\"available\":8}" }],
    "structuredContent": { "available": 8 }
  }
}
```

练习时可以把三段 JSON 分别放进 [工具箱](../../tools/) 格式化，找出定义和调用里共同出现的字段。格式化只能检查 JSON 语法，参数是否满足约束需要额外的 Schema 校验。

完整字段见 [MCP 工具规范](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)。
