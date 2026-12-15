---
title: AI Agent 是怎么调用工具的？
shortTitle: Agent 工具调用
category: AI 工程
tags: [Agent, Python, 工具调用]
date: 2026-12-10
series: AI Agent 开发
chapter: 1
description: 用一个本地库存查询函数，拆开模型选择工具、应用执行和结果回传这三个步骤。
---

假设有人问「仓库里还剩几把白色键盘？」库存每分钟都在变化，模型需要拿到当前记录才能回答。我们先把整个调用过程缩成一段能够离线运行的 Python 程序。

## 把问题翻译成一次调用

应用可以向模型提供一个名为 `get_stock` 的工具，约定输入是商品编号 `sku`。模型根据问题提出调用请求，应用决定是否执行，并把工具的结果带回下一轮对话。

这里用一段固定的 JSON 模拟模型产生的请求。为了专注于执行逻辑，省去了模型 API 的请求外壳和调用编号。

```python
import json

stock = {"KB-WHITE": 8, "KB-BLACK": 0}

def execute(call):
    if call.get("name") != "get_stock":
        return {"error": "未知工具"}

    args = call.get("arguments")
    if not isinstance(args, dict) or not isinstance(args.get("sku"), str):
        return {"error": "需要字符串类型的 sku"}

    sku = args["sku"]
    if sku not in stock:
        return {"error": "找不到商品"}
    return {"sku": sku, "available": stock[sku]}

call = json.loads('{"name":"get_stock","arguments":{"sku":"KB-WHITE"}}')
print(json.dumps(execute(call), ensure_ascii=False))
```

## 看清返回值的含义

把代码保存为 `stock.py`，运行 `python3 stock.py`。第一次会得到下面的结果。

```json
{"sku": "KB-WHITE", "available": 8}
```

把编号改成 `KB-BLACK` 再运行一次。库存为 0 仍然是一次成功查询。如果写成 `if not stock.get(sku)`，就会把缺货和编号不存在混为一谈。

## 接回模型时要保留什么

真正接入模型时，先解析调用参数，执行上面的函数，再将结果和原调用的标识一起交回模型。一轮返回多个调用时，要分别匹配各自的标识。这样能避免把白色键盘的库存讲成黑色键盘的库存。

下一章把这个函数描述成一个可被客户端发现的 MCP 工具。关于模型与应用各自负责的步骤，可参阅 [OpenAI 的工具调用指南](https://developers.openai.com/api/docs/guides/function-calling)。
