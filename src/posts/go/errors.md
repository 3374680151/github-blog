---
title: 包装错误后，怎样保留原来的失败原因？
shortTitle: 追踪错误链
category: Go 编程
tags: [Go, 错误处理]
date: 2026-11-08
series: Go 语言进阶
chapter: 3
description: 比较 %v 和 %w 的行为，用 errors.Is 判断错误链里是否包含超时。
---

排查超时时，只知道「超时」往往不够。我们还希望知道是在加载配置、查询库存，还是发送请求时超时。调用方也可能需要据此决定下一步动作。

## 留下上下文

以下程序把同一个错误分别包装成两条消息。复制到 `main.go`，执行 `go run main.go`。

```go
package main

import (
    "context"
    "errors"
    "fmt"
)

func main() {
    cause := context.DeadlineExceeded
    a := fmt.Errorf("load inventory: %v", cause)
    b := fmt.Errorf("load inventory: %w", cause)
    fmt.Println(a.Error() == b.Error())
    fmt.Println(errors.Is(a, cause))
    fmt.Println(errors.Is(b, cause))
}
```

## 对照三行输出

第一行是 true。两种写法生成的文本相同。第二行是 false，使用 `%v` 格式化后，原错误的文字留在了新消息里。第三行是 true，使用 `%w` 时，原始错误仍然可以沿错误链找到。

因此，即使上层添加了更多说明，也可以用 `errors.Is(err, context.DeadlineExceeded)` 来识别超时。

## 决定暴露哪些细节

把一个内部错误包装进返回值，就允许调用者依赖它。如果底层实现随后从文件切换到了数据库，先前公开的错误类型可能不再适用。稳定的业务接口可以定义自己的错误值，把底层细节保留在内部日志里。

相关设计取舍见 [Go 官方的错误包装说明](https://go.dev/blog/go1.13-errors)。
