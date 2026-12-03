import fs from "node:fs";

const PORT = 9333;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = "C:/Users/HP/Downloads/membership-website";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  let targets;
  for (let i = 0; i < 30; i += 1) {
    try {
      targets = await (await fetch(`${BASE}/json/list`)).json();
      if (targets.length) break;
    } catch {}
    await sleep(500);
  }
  const target = targets.find((t) => t.type === "page");
  if (!target) throw new Error("No page target");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let id = 0;
  const pending = new Map();
  const consoleMessages = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.consoleAPICalled") {
      consoleMessages.push({
        type: msg.params.type,
        text: msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(" "),
      });
    }
    if (msg.method === "Runtime.exceptionThrown") {
      consoleMessages.push({
        type: "exception",
        text:
          msg.params.exceptionDetails.exception?.description ||
          msg.params.exceptionDetails.text,
      });
    }
    if (msg.method === "Log.entryAdded") {
      consoleMessages.push({
        type: msg.params.entry.level,
        text: msg.params.entry.text,
      });
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const messageId = ++id;
      pending.set(messageId, { resolve, reject });
      ws.send(JSON.stringify({ id: messageId, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || "evaluate failed");
    }
    return result.result.value;
  };

  const shot = async (name) => {
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const file = `${OUT}/${name}`;
    fs.writeFileSync(file, Buffer.from(data, "base64"));
    console.log("saved", file);
  };

  const setViewport = (width, height, mobile = false) =>
    send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
      screenWidth: width,
      screenHeight: height,
    });

  const diagnostics = () =>
    evaluate(`(() => {
      const q = (s) => document.querySelector(s);
      const cs = (el) => el ? getComputedStyle(el) : null;
      const canvas = q('.ocean-canvas-layer canvas');
      let renderer = null;
      if (canvas) {
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        if (gl) {
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'webgl';
        }
      }
      const link = q('a[href="/members"]');
      const linkRect = link ? link.getBoundingClientRect() : null;
      const hit = linkRect && linkRect.top > 0 && linkRect.bottom < innerHeight
        ? document.elementFromPoint(linkRect.left + linkRect.width / 2, linkRect.top + linkRect.height / 2)
        : null;
      return {
        viewport: [innerWidth, innerHeight],
        dpr: devicePixelRatio,
        scrollY,
        scrollHeight: document.documentElement.scrollHeight,
        depthVar: cs(document.documentElement).getPropertyValue('--ocean-depth').trim(),
        depthLabel: q('.ocean-gauge__scale span')?.textContent,
        canvas: canvas ? { css: [canvas.clientWidth, canvas.clientHeight], px: [canvas.width, canvas.height] } : null,
        renderer,
        canvasLayerReady: q('.ocean-canvas-layer')?.dataset.ready,
        fallbackWavesOpacity: cs(q('.ocean-fallback-waves'))?.opacity,
        introHeight: q('.ocean-intro')?.getBoundingClientRect().height,
        titleOpacity: cs(q('.ocean-title__line'))?.opacity,
        titleTransform: cs(q('.ocean-title__line'))?.transform,
        contentTransform: cs(q('.ocean-intro__content'))?.transform,
        gaugeDisplay: cs(q('.ocean-intro__gauge'))?.display,
        cueHref: q('.ocean-scroll-cue')?.getAttribute('href'),
        header: { h1: cs(q('header h1'))?.fontSize, background: cs(q('header'))?.backgroundImage?.slice(0, 60) },
        card: { border: cs(q('section.border-green-500'))?.borderColor, radius: cs(q('section.border-green-500'))?.borderRadius },
        buttons: [...document.querySelectorAll('a[href="/members"], a[href="/Newmember"]')].map(a => ({ href: a.getAttribute('href'), bg: cs(a).backgroundColor, pe: cs(a).pointerEvents })),
        linkHitTag: hit ? { tag: hit.tagName, text: (hit.textContent || '').trim().slice(0, 40) } : null,
        linkClickable: hit ? hit.closest('a')?.getAttribute('href') || null : null,
      };
    })()`);

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");

  // ---- desktop intro
  await setViewport(1440, 900);
  await send("Page.navigate", { url: "http://localhost:3000" });
  await sleep(5000);
  console.log("INTRO", JSON.stringify(await diagnostics(), null, 2));
  await shot("shot-intro-desktop.png");

  // ---- scroll into dashboard
  await evaluate("window.scrollTo(0, 1000); true");
  await sleep(1600);
  console.log("HEADER", JSON.stringify(await diagnostics(), null, 2));
  await shot("shot-header-desktop.png");

  await evaluate("window.scrollTo(0, 1800); true");
  await sleep(1200);
  await shot("shot-cards-desktop.png");

  // ---- click test on Search Member
  const clicked = await evaluate(`(() => {
    const link = document.querySelector('a[href="/members"]');
    link.scrollIntoView({ block: 'center' });
    return true;
  })()`);
  await sleep(1200);
  const rect = await evaluate(`(() => { const r = document.querySelector('a[href="/members"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: rect.x, y: rect.y, button: "left", clickCount: 1 });
  await sleep(2000);
  console.log("CLICK RESULT", clicked, await evaluate("location.pathname"), rect);

  // ---- tablet intro
  await setViewport(834, 1112);
  await evaluate("window.scrollTo(0, 0); true");
  await send("Page.navigate", { url: "http://localhost:3000" });
  await sleep(4500);
  await shot("shot-intro-tablet.png");

  // ---- mobile intro
  await setViewport(390, 844, true);
  await send("Page.navigate", { url: "http://localhost:3000" });
  await sleep(4500);
  console.log("MOBILE", JSON.stringify(await diagnostics(), null, 2));
  await shot("shot-intro-mobile.png");
  await evaluate("window.scrollTo(0, 900); true");
  await sleep(1500);
  await shot("shot-dashboard-mobile.png");

  console.log("CONSOLE", JSON.stringify(consoleMessages, null, 2));
  ws.close();
}

main().catch((error) => {
  console.error("FAILED", error);
  process.exit(1);
});
