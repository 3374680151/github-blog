---
title: Go 的 channel 应该由谁关闭？
shortTitle: 关闭 channel
category: Go 编程
tags: [Go, 并发, Channel]
date: 2026-12-05
series: Go 语言进阶
chapter: 1
reader:
  layout: wide
  wrap: true
description: 用两个并发生产者和一个消费者，说明如何判断发送已经结束，让 range 正常退出。
---

一个 goroutine 负责算平方，另一个负责打印结果。只有一个发送方时，它可以在最后一次发送之后关闭 channel。如果再加一个发送方，谁知道另一个已经发完了？

## 让两个发送方共享结果通道

把下面的代码存为 `main.go`，在安装了 Go 的终端运行 `go run main.go`，也可以粘贴到 [Go Playground](https://go.dev/play/)。

```go
package main

import (
    "fmt"
    "sync"
)

func main() {
    results := make(chan int)
    var senders sync.WaitGroup
    for _, n := range []int{2, 3} {
        senders.Add(1)
        go func(x int) {
            defer senders.Done()
            results <- x * x
        }(n)
    }

    go func() {
        senders.Wait()
        close(results)
    }()

    for value := range results {
        fmt.Println(value)
    }
}
```

## 观察程序结束的条件

运行几次，你应该都能看到 4 和 9，顺序则取决于调度。每个发送方在发送结束后执行 `Done`。协调它们的 goroutine 等到计数归零，再关闭结果通道。

接收方通过 `range` 取完已有值，在通道关闭且没有剩余值时退出。它无需提前知道结果一共有几条。

## 为什么要单独等待

如果把 `senders.Wait()` 放在主 goroutine 的接收循环前面，无缓冲通道上的发送会等接收方，而主 goroutine 又在等发送结束，程序无法继续。

如果让任意一个发送方自行关闭共享通道，另一个发送方还有可能继续写入，导致 panic。判断关闭位置时，找出谁能够确认后续再也不会出现发送操作。

这也是 [Go 并发流水线示例](https://go.dev/blog/pipelines) 中合并多个输入时使用的思路。
