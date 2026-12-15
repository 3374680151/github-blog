---
title: context 超时以后，任务会自己停下来吗？
shortTitle: context 超时取消
category: Go 编程
tags: [Go, 并发, Context]
date: 2026-11-20
series: Go 语言进阶
chapter: 2
description: 让一个等待任务同时监听结果和取消信号，观察超时怎样传到调用方。
---

设置了 50 毫秒的超时，耗时两秒的任务仍有可能继续执行。原因是 Context 提供了取消信号，具体的工作代码需要主动响应这个信号。

## 在等待点处理取消

下面的例子用计时器模拟等待结果。把它保存成 `main.go` 后执行 `go run main.go`。

```go
package main

import (
    "context"
    "fmt"
    "time"
)

func wait(ctx context.Context) error {
    timer := time.NewTimer(2 * time.Second)
    defer timer.Stop()
    select {
    case <-ctx.Done():
        return ctx.Err()
    case <-timer.C:
        return nil
    }
}

func main() {
    ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
    defer cancel()
    fmt.Println(wait(ctx))
}
```

## 调整截止时间

在正常调度下，程序先收到 Context 的完成信号，打印 `context deadline exceeded`。把 50 毫秒改成 3 秒后，计时器通常会先完成，函数返回 nil。

`defer cancel()` 负责在调用方返回时释放相关资源。即使任务提前完成，也应调用取消函数。

## 检查真实的阻塞点

把示例替换为实际工作时，检查网络请求、数据库查询和 channel 收发是否都能感知取消。计算密集型循环可以在每批任务之间检查 `ctx.Err()`，避免一边超时返回，一边继续消耗资源。

更多用法见 [Go context 包文档](https://pkg.go.dev/context)。
