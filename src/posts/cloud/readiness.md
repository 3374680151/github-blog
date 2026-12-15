---
title: Pod 正在运行，为什么还没有流量？
shortTitle: Pod 就绪探针
category: 云原生
tags: [Kubernetes, 探针]
date: 2026-11-10
series: 云原生实战
chapter: 3
description: 从一次应用预热出发，区分启动、就绪与存活探针的职责。
---

一个服务在启动三秒后就能监听端口，但还需要半分钟加载索引。这时进程已经运行，搜索功能却还不能给出正确的答案。

## 约定两个检查接口

让应用在事件循环正常时给 `/live` 返回 200，在索引准备好以后才给 `/ready` 返回 200。预热期间后者返回 503。这样同一个容器可以同时表达「仍然健康」和「暂时无法服务」。

## 配置容器探针

下面是 Pod 容器配置的一部分，前提是应用已实现这些路径。

```yaml
startupProbe:
  httpGet: { path: /live, port: 8080 }
  periodSeconds: 2
  failureThreshold: 30
livenessProbe:
  httpGet: { path: /live, port: 8080 }
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /ready, port: 8080 }
  periodSeconds: 3
```

启动探针成功前，存活和就绪探针会等待。启动完成后，就绪检查失败会影响 Pod 的 Ready 状态。存活检查持续失败达到阈值时，kubelet 会终止相应容器，后续行为取决于重启策略。

## 从现象倒推检查项

当 Pod 显示 Running，READY 却是 0/1，可以先看 `kubectl describe pod` 的事件，确认失败的探针名称、路径和状态码。若重启次数稳定而就绪检查持续返回 503，下一步应查看索引加载日志。

更详细的行为见 [Kubernetes 探针说明](https://kubernetes.io/docs/concepts/workloads/pods/probes/)。
