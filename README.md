# CodeSeed 文档上传教程

[上传已有文档](#已经写好了怎么上传) · [复制正文模板](#文档怎么写) · [选上传目录](#上传到哪个文件夹) · [在网页上新建](#直接在-github-上写一篇) · [确认上线](#怎么确认发布成功)

**正文用 Markdown 文件（`.md`），上传到 [`src/posts/`](src/posts/) 下。** 有截图就把正文和图片放进同一个文章文件夹，整个文件夹一起上传。只写文字可以直接传一个 `.md` 文件。用浏览器就能完成，不用安装开发工具。

## 已经写好了怎么上传

以给 Kubernetes 手册的「第二阶段 · 集群部署与管理」加一篇《节点排障》为例。

1. 登录 GitHub，打开[第二阶段文件夹](src/posts/云原生/Kubernetes%20技术手册/第02阶段-集群部署与管理/)。看最后一篇的编号，已有 `01` 到 `05` 时，下一篇就用 `06`。
2. 纯文字文档命名为 `06-节点排障.md`，直接看第 3 步。**带图文档**按下面的结构整理，把原来的 `节点排障.md` 改名为 `README.md`，放进 `06-节点排障` 文件夹。这里的 `README.md` 是文章正文，仓库首页的使用教程不用改。

   ```text
   06-节点排障/
   ├── README.md
   └── images/
       └── result.png
   ```

3. 回到刚才的第二阶段页面，点 **Add file → Upload files**（添加文件 → 上传文件）。把 **整个 `06-节点排障` 文件夹** 拖进去。纯文字只拖入 `06-节点排障.md` 即可，两种方式选一种。
4. 检查上传列表。带图文档应该同时看到 `06-节点排障/README.md` 和 `06-节点排障/images/result.png`。如果只看到单独的 `README.md`，先取消，重新拖入外层文件夹。
5. 填写提交说明，例如「新增节点排障」，选择直接提交到 `main`，点 **Commit changes**（提交更改）。网站会自动构建，接下来[确认是否上线](#怎么确认发布成功)。

> 用 Typora 写好的笔记可以保留原来的图片目录。例如正文引用 `![节点状态](节点排障.assets/result.png)`，就把 `节点排障.assets/` 和正文一起放进文章文件夹。改成 `images/` 时，正文里的路径也要一起改。

## 文档怎么写

用 UTF-8 编码保存为 `.md`，检查文件名末尾有没有多出 `.txt`。Word 和 PDF 请先转成 Markdown，压缩包先解压。直接改扩展名无法转换内容。

**可以从第一行 `#` 开始写，不需要填写 `---` 配置。** 复制下面的模板后，把标题、正文和图片路径换成自己的内容。

````markdown
# 节点排障

这里记录如何查看 Kubernetes 节点的运行状态。

## 查看节点状态

在终端执行下面的命令。

```bash
kubectl get nodes
```

![节点状态](images/result.png)

## 检查异常节点

### 记录现象

- 节点名称
- 异常状态
- 发生时间
````

| 要写的内容 | 怎么写 |
| --- | --- |
| 文章标题 | 第一行写 `# 节点排障`，整篇用一个一级标题。`#` 后留一个空格。 |
| 章节目录 | 用 `##` 写大节，`###` 写小节。网站自动生成目录，一份文档计一篇。 |
| 命令和配置 | 像模板一样用三枚反引号包住代码，开头可标 `bash`、`yaml` 等语言，结尾另起一行。 |
| 图片 | `![说明](images/result.png)` 从正文所在文件夹找图。文件名大小写要一致。没有截图就删掉这行，避免引用不存在的图片。 |
| 分类和顺序 | 文件夹决定归属，`01-`、`02-` 决定同一阶段内的顺序。无需填写标签或文首配置。 |

复制已有文章时，**删除新文件开头复制来的 `permalink`**，避免新旧文章网址冲突。编辑原文时保留原来的值。上传前检查正文和截图，隐藏密码、令牌等敏感信息。

## 上传到哪个文件夹

下表从 [`src/posts/`](src/posts/) 开始。网页上传时，先打开目标目录，再拖入最后一列的文件或文件夹。目标目录还不存在时，可以用下一节的网页新建方式。

| 想发布什么 | 在 `src/posts/` 下进入 | 从电脑拖进去 |
| --- | --- | --- |
| Linux 独立文章 | `Linux/` | `排查磁盘占用.md` 或带图的 `排查磁盘占用/` |
| 现有手册加一篇 | [云原生 → Kubernetes 技术手册 → 第02阶段](src/posts/云原生/Kubernetes%20技术手册/第02阶段-集群部署与管理/) | `06-节点排障/` |
| 手册新增一个阶段 | [云原生 → Kubernetes 技术手册](src/posts/云原生/Kubernetes%20技术手册/) | `第06阶段-监控/`，里面放 `01-Prometheus.md` |
| 新建一本技术手册 | [云原生](src/posts/云原生/) | `Docker 实战/`，里面放 `第01阶段-入门/01-安装.md` |
| 新建 Linux 分类 | [直接停在 src/posts](src/posts/) | `Linux/`，里面放 `排查磁盘占用.md` |

带图文章文件夹里统一放 `README.md` 和图片目录。每个阶段可以从 `01` 重新编号。新建分类、手册或阶段时，至少放一篇正文，网站才会显示。

## 直接在 GitHub 上写一篇

1. 打开 [src/posts](src/posts/)，点 **Add file → Create new file**（添加文件 → 新建文件）。
2. 在文件名栏输入 `Linux/排查磁盘占用.md`。用 `/` 分隔目录，GitHub 会创建缺少的文件夹。已经在 `src/posts/` 里面，不用重复输入这段前缀。
3. 在编辑区写入下面的内容，点 **Preview**（预览）检查标题和段落。

   ```markdown
   # 排查磁盘占用

   ## 查看分区

   运行 `df -h`，找到可用空间不足的分区。
   ```

4. 点 **Commit changes**，填写提交说明，选择 `main` 并确认提交。发布后去[技术文章](https://3374680151.github.io/github-blog/categories/)选择 Linux。它是独立文章，不会生成一本手册。

## 怎么确认发布成功

打开 [GitHub Actions](https://github.com/3374680151/github-blog/actions/workflows/deploy-docs.yml)，找到与提交说明对应的那次运行。**等 `build` 和 `deploy` 都成功**，再打开网站。

- **手册章节**　进入[技术手册](https://3374680151.github.io/github-blog/handbooks/) → [Kubernetes 技术手册](https://3374680151.github.io/github-blog/handbooks/?book=k8s) → 第二阶段，点「节点排障」检查正文和截图。
- **独立文章**　在[技术文章](https://3374680151.github.io/github-blog/categories/)里搜索文章标题。
- **没有触发发布**　先确认文件已经进入 `main`。如果提交到了其他分支，合并到 `main` 后才会发布。
- **构建失败或图片不显示**　打开失败的步骤查看报错，核对图片是否已上传、路径和大小写是否一致。把 `C:\...` 或 `/Users/...` 这样的本机路径改成 `images/result.png` 这样的相对路径。

<details>
<summary>一次上传很多文档时，如何用 Git 批量提交</summary>

[GitHub 网页上传](https://docs.github.com/zh/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)每次最多 100 个文件，单个文件最大 25 MiB。截图很多时可以用 Git 把正文和配图一起提交。

第一次在这台电脑上使用时，安装 Git 后运行以下命令。

```bash
git clone https://github.com/3374680151/github-blog.git
cd github-blog
```

已有仓库时，进入 `github-blog` 目录，保存好本地改动，先运行 `git switch main` 和 `git pull --ff-only origin main`。把整理好的文件复制到对应的 `src/posts/` 子目录，再从仓库根目录运行以下命令。

```bash
git add -- src/posts
git diff --cached --stat
```

确认列表中只有准备发布的正文和配图，再提交并推送。

```bash
git commit -m "新增学习笔记"
git push origin main
```

</details>

[更多文档设置与站点维护](docs/maintenance.md) · [GitHub 新建文件说明](https://docs.github.com/zh/repositories/working-with-files/managing-files/creating-new-files)
