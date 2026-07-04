# frontend-rice

成熟期水稻地块 3D 预览模块。这个仓库只保留水稻地块移植所需文件，不包含单株水稻预览和玉米地块代码。

## 运行预览

```powershell
pnpm install
pnpm dev
```

打开：

- `http://127.0.0.1:5173/`
- 或 `http://127.0.0.1:5173/rice-field.html`

如果端口被占用，Vite 会自动换到下一个端口，以终端输出为准。

## 文件结构

```text
frontend-rice/
  index.html
  rice-field.html
  package.json
  pnpm-lock.yaml
  pnpm-workspace.yaml
  public/
    models/
      rice_plant_threejs_colored.glb
  src/
    rice-field/
      rice-field.js
      rice-field.css
```

## 移植到现有前端

把下面三个部分复制到目标项目：

1. `src/rice-field/rice-field.js`
2. `src/rice-field/rice-field.css`
3. `public/models/rice_plant_threejs_colored.glb`

目标页面里需要有一个 canvas：

```html
<canvas id="rice-field-canvas"></canvas>
```

然后在页面入口引入：

```js
import "./src/rice-field/rice-field.js";
```

如果目标项目是 Vite/React/Vue，模型文件建议仍放在：

```text
public/models/rice_plant_threejs_colored.glb
```

因为当前脚本用的是这个路径：

```js
"/models/rice_plant_threejs_colored.glb"
```

如果目标项目改了静态资源目录，需要同步修改 `rice-field.js` 里的 GLB 路径。

## 地块参数

在 `src/rice-field/rice-field.js` 中：

```js
const FIELD = {
  rows: 6,
  cols: 11,
  rowSpacing: 1.05,
  colSpacing: 0.93,
};
```

当前效果：

- 6 行 x 11 列水稻阵列
- 成熟期偏干湿泥田
- 局部薄水光、泥痕和轻微裂纹
- 隐藏 GLB 自带根部土球
- 保留单株高度 `2.35`
- 顶部绿色稻穗已适当下移

## 给 Codex 的移植提示

可以把下面这段发给 Codex：

```text
请把 frontend-rice 仓库里的水稻地块移植到当前前端项目。
只需要迁移水稻地块，不要迁移单株水稻预览或玉米相关代码。
复制 public/models/rice_plant_threejs_colored.glb，
复制 src/rice-field/rice-field.js 和 src/rice-field/rice-field.css，
在目标页面放置 <canvas id="rice-field-canvas"></canvas>，
并确保 three 依赖可用。保持 GLB 路径为 /models/rice_plant_threejs_colored.glb，
除非目标项目的静态资源目录不同。
```
