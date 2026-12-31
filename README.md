# 六魂花战 MV

**[▶ 在线看原版 · 在本机渲染全片](https://flowey.guiguisocute.com/)**　含频闪与恐怖画面，请酌情观看。

**[下载原版 V3 · 1080p60 MP4 · 909 MB](https://github.com/guiguisocute/flowey-mv-source/releases/download/v1.0.0/garden_full_1080p60_v3.mp4)**　可直接下载原始成片，无需浏览器渲染。

选择画质，点「渲染全片」，保持页面在前台。首次渲染可能需要几分钟，较慢的设备会更久。完成后点「开始观看」，即可拖动到任意位置。中途关掉页面，下次用同一浏览器打开可以继续渲染。浏览器清理站点数据或影片更新后需要重新渲染。

手机建议从 540p 开始。渲染时会临时存储分段和成片，请多留一些空间。若想更换画质，点「清除本机缓存」。空间不足或不想等待时也可以[直接实时播放](https://flowey.guiguisocute.com/?live=1)。

渲染完成后，点「保存本机视频」或播放栏上的下载按钮，即可保存当前画质的 MP4。播放器采用 [Media Chrome](https://github.com/muxinc/media-chrome)，支持拖动进度、前后跳转 10 秒、倍速、音量、循环和全屏。画中画、AirPlay 等选项随浏览器能力和窗口宽度而异。

一部用代码拍摄的 [UNDERTALE](https://undertale.com/) 同人 MV。47 个场景从冷开场连续到片尾，全长 10 分 25.511 秒。精灵、网页元素和着色器在同一个 WebGL 2 舞台上合成，可以按时间导出任意一帧或一段视频。

中文、英文两版成片在 [Releases](https://github.com/guiguisocute/flowey-mv-source/releases/latest) 下载，含频闪与恐怖画面。本分支是中文版，英文版源码在 [`en`](https://github.com/guiguisocute/flowey-mv-source/tree/en) 分支。

![六颗灵魂与红心停在星空和水面之间，来自成片第 364.602 秒](docs/six-souls.png)

## 渲染上图

需要 Node.js 22.12 或更新版本，以及支持 WebGL 2 和 CanvasDrawElement 的 Chrome。离线渲染使用 Node.js 内置模块，无需安装 npm 依赖。已在 Windows 上用 Node.js 24 和 Chrome 159 测试。

```sh
git clone https://github.com/guiguisocute/flowey-mv-source.git
cd flowey-mv-source
npm start
```

命令会启动独立的无头 Chrome，生成 `output/frame-364.602.png` 后退出。若 Chrome 安装在自定义目录，将环境变量 `PV_CHROME` 指向浏览器可执行文件。

## 找到场景，导出片段

时间从成片第一帧开始，以秒为单位。运行 `npm run scenes` 可以查看各段的起止时间、编号和名称。比如主战第一段从第 81.023 秒开始。

```sh
npm run scenes
npm run still -- --time 84 --width 1920
npm run clip -- --from 83 --to 85 --width 1280 --fps 60
```

导出 MP4 还需要带 libx264 的 FFmpeg。将它加入 PATH，或用 `PV_FFMPEG` 指定可执行文件。输出写入 `output/`，相同时间的文件会被覆盖。

| 参数 | 用途 | 默认值 |
| --- | --- | --- |
| `--time` | PNG 取帧时刻 | 364.602 秒 |
| `--from`、`--to` | 视频的起点和终点，终点不包含在内 | 从 0 秒开始，取 1 秒 |
| `--width` | 画面宽度，取 256 到 7680 内的 32 的倍数，高度按 16∶9 计算 | 1280 |
| `--fps` | 视频帧率，1 到 120 的整数 | 60 |
| `--samples` | 运动模糊与景深采样预算，预览可降到 4 | 图片 48，视频 40 |
| `--audio` | 与成片同步的本地混音文件 | 静音 |

## 使用自己的音轨

仓库包含渲染所需的视觉素材，未附带配乐、音效包和最终混音。要导出带声音的片段，请准备有权使用的本地音轨，文件第 0 秒应对齐冷开场。原片的音乐在第 32.431 秒进入，中间有 24 秒停顿。直接使用从歌曲第一拍开始的文件会错位。

```sh
npm run clip -- --from 83 --to 85 --audio media/mix.wav
```

程序会截取音轨中相同的两秒。整片导出可将时间范围设为 `--from 0 --to 625.511`。建议先渲染短片段确认速度和同步。

## 构建网页播放器

[播放器](watch/)使用同一套场景和镜头。构建时将静态 HTML 图层转成纹理，浏览器用 WebGL 2 在本机绘制。服务器只提供程序、素材和音轨。桌面默认 720p30，触屏和部分低内存设备优先使用 540p30，支持的设备可选 1080p60。画质选项会影响分辨率、帧率和每帧采样次数。

默认模式使用 WebCodecs 编码 H.264，每秒设置关键帧，按四秒一组写入 IndexedDB。完成后用 Mediabunny 封装视频和已有的 AAC 原声，将分段替换为本地 MP4。缓存仅保存在当前设备的浏览器内。再次访问仍需加载网页。

若浏览器不支持 H.264 编码，兼容模式按秒保存 360p30 JPEG 帧，用原声同步回放。优先播放缓存的原声，浏览器拒绝本机音频地址时会联网读取原声。保存时使用 MP4Box.js 将缓存帧与原声封装为 Motion JPEG 和 AAC 的 MP4，文件较大。若系统播放器不支持这种格式，可使用 VLC 打开。

实时模式可选择「自动采样」「原版采样」和「流畅模式」。暂停时按原版参数重绘。桌面端可用空格暂停或继续，左右键跳转 5 秒，M 静音，F 全屏。

在项目根目录执行以下命令。构建需要 Chrome、FFmpeg 和 FFprobe，播放器依赖单独安装在 `watch/`。

```sh
npm --prefix watch ci
npm --prefix watch run build
npm --prefix watch run check
npm --prefix watch run check:frames -- --mobile
python -m http.server 4197 --bind 127.0.0.1 --directory watch/dist
```

打开 [本地播放页](http://127.0.0.1:4197/)。默认构建生成等长静音轨。若有权使用同步的 AAC 混音，可在构建前把环境变量 `PV_AUDIO` 设为本地 M4A 文件的绝对路径。部署 Cloudflare Pages 时只上传 `watch/dist/`，其中包含本次构建使用的音轨。密钥、混音源文件和构建产物均不需要提交。

在 HTTPS 或 localhost 上测试本机渲染。运行 `npm --prefix watch run check:frames -- --local` 可在支持 H.264 编码的 Chrome 中实测整片渲染、中断恢复和重新打开后跳播。回放时测试服务器会拒绝加载场景、纹理包和混音。

实时模式在手机上先准备首个场景，点按后再加载混音和后续场景。Cloudflare Pages 上只有 `/mix.m4a` 经过播放页的 Worker，按浏览器请求的字节范围返回音频。若部署到其他平台，请确保服务器支持音频的 HTTP Range 请求。

`--mobile` 测试用 Chrome 模拟点按前没有 `canplay` 事件的情况，检查能否进入播放以及音画是否都在前进。有本地 1080p60 参考成片时，将 `PV_MASTER` 指向该文件或将它放在 `media/master.mp4`。运行 `npm --prefix watch run check:frames -- --all` 可在 Chrome 中检查播放、暂停和全部场景中点。测试将网页和参考帧缩到 640×360，再计算 RGB 平均绝对误差，误差达到 10（满量程 255）时报错。

## 阅读源码

- [场景顺序](src/scenes/index.js)列出全部段落。每段的 `build` 创建舞台对象，`dom` 每帧更新一次，`pose` 在快门采样时更新位置和相机。
- [动画与节拍](src/engine/anim.js)提供缓动、弹簧和节拍换算。[停顿映射](src/engine/pause.js)处理音乐中断。场景内部以歌曲起点为零，命令行自动换算为成片时间。
- [舞台](src/engine/stage.js)与[着色器](src/engine/shaders.js)负责镜头、景深、曝光和后期处理。[画面组件](src/ui/)组合角色、粒子和界面。
- [素材](src/assets/)包含图像与点阵数据，[场景数据](src/data/)包含图集坐标、运动轨迹和模型参数。

运行 `npm test` 检查场景连接、动画边界和导出参数。这组测试无需 Chrome 和 FFmpeg。

修改画面或替换素材后，可运行 `npm run test:frames`。它会在 Chrome 中依次渲染每个场景的中点，检查场景编号和素材加载结果，不写出文件。

## 署名与许可

导演为可爱归归。原作 **UNDERTALE** 和原曲作者为 **Toby Fox**。原片采用 **DM DOKURO** 的 Remix《g a r d e n》。

本项目的程序代码采用 [GNU GPL 第 3 版](LICENSE)（`GPL-3.0-only`）。第三方美术、字体、商标与音乐保留各自的权利归属。素材来源及完整创作名单见[署名说明](CREDITS.md)。
