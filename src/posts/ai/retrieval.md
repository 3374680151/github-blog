---
title: RAG 入门，先确定检索到了哪段文字
shortTitle: RAG 检索验证
category: AI 工程
tags: [RAG, Python, 知识库]
date: 2026-11-12
series: AI Agent 开发
chapter: 3
reader:
  layout: focus
  summary: false
description: 用三段小文档做一次关键词检索，把召回错误和生成错误分开定位。
---

库存工具可以查出键盘还有几把。换成「键盘保修多久」，答案更可能藏在售后文档中。RAG 把检索到的材料放进模型上下文，让生成过程有可引用的依据。

## 给每段文档一个编号

这个例子先用词项重叠数量给候选片段打分。手动把问题拆成关键词，可以把注意力放在召回结果上，不需要搭建向量数据库。

```python
docs = {
    "A": "键盘自签收起保修两年。",
    "B": "鼠标自签收起保修一年。",
    "C": "键盘包装中附有接收器。"
}
terms = ["键盘", "保修"]
scores = [(sum(term in text for term in terms), key)
          for key, text in docs.items()]
for score, key in sorted(scores, reverse=True):
    if score:
        print(key, score, docs[key])
```

## 改变一个词，观察排名

运行后，A 同时命中两个词，B 和 C 各命中一个。去掉「键盘」，A 和 B 就同分了。此时只保留排名第一的片段，很容易把另一件商品的保修期限送进模型。

再试着把「保修」改成「质保」。简单的子串匹配不认识同义词，A 和 C 又会同分。遇到这种情况，可以先尝试补充同义词，再比较是否需要引入向量检索。

## 给生成阶段留一份证据

把文档编号和原文一起交给模型，要求答案标出依据。调试时同时记录问题、候选编号和最后实际放入上下文的片段。如果 A 从未出现在候选中，优先排查检索。如果 A 已经送入模型而答案依然不对，再检查上下文中是否混入了其他商品。

可以继续对照 [Microsoft 的 RAG 概览](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview) 了解更完整的检索流程。
