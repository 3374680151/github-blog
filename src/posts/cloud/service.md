---
title: Kubernetes Service 如何找到 Pod？
shortTitle: Service 选择 Pod
category: 云原生
tags: [Kubernetes, Service, EndpointSlice]
date: 2026-12-08
series: 云原生实战
chapter: 2
description: 从一份 Service 配置出发，沿着标签、端口和 EndpointSlice 检查请求的去向。
---

应用更新时 Pod 的地址可能改变，调用方仍然可以访问同一个 Service。理解这个过程，可以先读一个只有一个选择条件的例子。

## 读懂 selector 和端口

假设同一命名空间中有两个 Pod，标签都是 `app: catalog`，进程监听 8080。对应的 Service 可以这样描述。

```yaml
apiVersion: v1
kind: Service
metadata:
  name: catalog
spec:
  selector:
    app: catalog
  ports:
    - name: http
      port: 80
      targetPort: 8080
```

服务对外提供集群内端口 80，目标进程使用端口 8080。选择器匹配的是 Pod 标签。即使 Deployment 叫 catalog，只要它创建的 Pod 缺少这个标签，选择器就匹配不到。

## 用三条命令查看对应关系

如果已有同名练习服务，在对应命名空间中运行下面的只读命令。没有集群也可以对照上面的 YAML 推导预期输出。

```bash
kubectl get service catalog -o yaml
kubectl get pods -l app=catalog -o wide
kubectl get endpointslices -l kubernetes.io/service-name=catalog -o yaml
```

先核对 Service 的选择器，再比较 Pod IP 和 EndpointSlice 中的 `endpoints[].addresses`。同一服务可能对应多个切片，检查时要看完整列表。

## 看到地址还要检查什么

还要看 `conditions.ready` 和切片端口。对于默认配置下的普通 Service，未就绪的 Pod 即使出现在切片中，通常也不会接收正常请求。如果目标端口与进程监听端口不一致，即便选择器完全正确也无法得到预期响应。

下一章会区分容器已经运行和应用已经准备好接收请求这两件事。参考 [Kubernetes Service 文档](https://kubernetes.io/docs/concepts/services-networking/service/)。
