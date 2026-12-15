---
title: Docker 端口映射的两个数字分别指什么？
shortTitle: Docker 端口映射
category: 云原生
tags: [Docker, 容器网络]
date: 2026-11-24
series: 云原生实战
chapter: 1
description: 用一个临时 Nginx 容器，区分宿主机的访问端口和容器里的监听端口。
---

在浏览器里打开本地的 18080 端口，为什么容器中的 Nginx 却在监听 80？这两个端口分属于不同的网络环境。

## 启动临时服务

在已启动 Docker 的开发机上，确认 18080 端口空闲后运行以下命令。它会在前台启动一个临时容器，首次运行可能需要拉取镜像。

```bash
docker run --rm -p 127.0.0.1:18080:80 nginx:alpine
```

这里 `127.0.0.1` 是宿主机绑定地址，`18080` 是访问入口，最后的 `80` 是容器内服务的端口。

## 从另一个终端观察

```bash
curl -I http://127.0.0.1:18080/
docker ps --format '{{.Names}}  {{.Ports}}'
```

如果启动成功，第一条命令应该返回 HTTP 响应头，第二条命令里可以看到形如 `127.0.0.1:18080->80/tcp` 的对应关系。

## 哪个数字可以换

在原终端按 Ctrl+C 停止容器。将 18080 改为另一个空闲端口后重新启动，访问地址要同步改变。最后的 80 只有在服务实际监听端口发生变化时才需要调整。

更多映射方式见 [Docker 端口发布文档](https://docs.docker.com/engine/network/port-publishing/)。
