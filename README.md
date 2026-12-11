# 字的旅程：一个汉字如何走出铅字时代

围绕王选团队汉字激光照排研究的复古档案风网页游戏。五关依次体验字盘寻字、字形放大、轮廓与参数、照排流程、纪念报纸编辑。内容依据北大研究所与档案馆资料，各关“当年与现在”说明史实与简化的边界，历史档案可随时阅读。

## 立即体验

双击 `docs/index.html`，用现代Chrome、Edge、Firefox或Safari打开。不用安装依赖、不用构建、不用登录。

也可在项目目录运行：

```powershell
python -m http.server 8000 --directory docs --bind 127.0.0.1
```

再访问 `http://127.0.0.1:8000`，结束时在终端按 Ctrl+C。建议用HTTP或发布网址获得更稳定的本地进度存储；不同浏览器对直接打开文件时的存储处理可能不同。

## 把它放到你的 GitHub，让大家体验

最省事的方法是使用随项目提供的 `字的旅程-GitHub发布包.zip`。先解压，不要把ZIP本身当作网站上传。这个包包含网站、三幅带来源登记的历史图像、说明和测试，不含官方网页原文或浏览器测试目录。

1. 登录 GitHub，新建一个 **Public** 仓库，例如 `type-journey`；勾选添加 README，创建仓库。不要在别人现有项目中操作。
2. 在仓库首页选择 **Add file → Upload files**，将解压出来的 `docs` 文件夹、`README.md` 等内容拖进去，保留目录结构。提交到 `main`。
3. 检查文件列表中确实有 **`docs/index.html`**，而不是多套了一层“发布包/docs”。
4. 打开仓库 **Settings → Pages**。
5. 在 **Build and deployment → Source** 选择 **Deploy from a branch**。
6. 在 **Branch** 选择 **main**，目录选择 **/docs**，点击 **Save**。
7. 等待部署任务完成，在同一页面查看实际网站地址。普通项目仓库通常是 `https://你的用户名.github.io/type-journey/`；以GitHub显示的URL为准。
8. 用手机打开网址，或发给朋友。分享的是网站地址，不是仓库文件预览地址。

GitHub官方配置说明：<https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>。步骤按2026-12-11查阅的文档整理；本项目没有代为建立仓库或部署。

后续修改：更新 `docs` 里的文件并提交到同一分支，会触发重新部署。更新完成但看到旧版时，先硬刷新或用无痕窗口检查。进度存在访问者浏览器中，不会因为普通刷新丢失；可用页脚“重置旅程”清除。

### 常见问题

- **404**：检查Pages是否选择 `main /docs`，`docs/index.html`是否存在，以及部署是否成功。
- **只有README**：你可能打开了仓库地址，或错误选择了根目录。打开Pages显示的网址。
- **页面没样式／按钮不动**：确保 `style.css`、`core.js`、`app.js` 和HTML都在同一个 `docs` 目录，没有漏传。
- **下载图片**：终章选对最后一问，完成纪念报纸后即可下载1200×1560 PNG。移动浏览器下载可能出现在“文件/下载”中。
- **隐私模式没有保存进度**：浏览器可能限制存储，仍可完成当前体验；页面会显示保存状态。

## 文件结构

```text
docs/
  index.html       网站入口
  style.css        复古档案风与响应式布局
  core.js          进度、输入与流程判断
  app.js           五关玩法、史料、Canvas图形和PNG导出
  assets/          历史图像、来源与权利状态清单
  favicon.svg      原创图标
  .nojekyll        静态发布标记
tests/
  core.test.cjs    逻辑测试
  browser.cjs      无外部依赖的Chrome浏览器检查
AGENTS.md          历史复原与开发约束
```

## 内容与素材边界

- 三幅史料图来自北京大学王选计算机研究所官网，详见 `docs/assets/SOURCES.md` 与 `manifest.json`。原图按原色、完整画幅展示，点击可放大；手稿年代不详。其余示意图由CSS和Canvas生成，不使用外部字体文件。
- 官方资料原文只留在本地 `资料/官方史料/`，不在发布包中。网页中提供原链接和原创释义。
- 字盘布局、笔画控制、照排流程都是教学简化，不是原机或原算法复刻。胶片与后续印刷明确分开。
- 不将500:1或700/710字每秒等缺少具体设备条件的指标用于评分；不编造真人对白。
- 标题与进度只在当前设备处理；没有分析统计、远程接口、账号或后台。

## 验证

Node.js环境中运行：

```powershell
node --test tests/core.test.cjs tests/public-content.test.cjs
node tests/browser.cjs
```

浏览器脚本使用Windows标准安装路径下的Chrome，启动隔离临时配置与本地HTTP服务，只访问项目页面；截图和下载保存在被忽略的 `.qa/`。其他系统需调整脚本的Chrome路径。测试结束关闭脚本创建的浏览器和服务器，不影响日常浏览器。

验证范围见 `验证记录.md`；尚未在真实手机Safari或公开GitHub Pages域名上验收。

## 公众版更新
已移除课程标签、制作说明式提示，将复原边界移入各关可展开的“当年与现在”；首页及相关关卡加入样机照片、手稿和团队合影。上传时务必保留整个 `docs/assets/` 目录。历史图片带有出处，但源站没有标注开放许可；不得把图片当作自由商用素材。
