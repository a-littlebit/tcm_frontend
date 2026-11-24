var Ce = Object.defineProperty;
var _e = (i, e, t) => e in i ? Ce(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t;
var B = (i, e, t) => _e(i, typeof e != "symbol" ? e + "" : e, t);
var Se = Object.defineProperty, de = (i, e, t) => e in i ? Se(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, Ae = (i, e, t) => (de(i, e + "", t), t);
class ue {
  /**
   * 创建事件实例
   */
  constructor() {
    Ae(this, "events", {});
  }
  /**
   * 监听事件
   * @param name 事件名称
   * @param callback 事件回调
   */
  on(e, t) {
    e && typeof t == "function" && (this.events[e] || (this.events[e] = /* @__PURE__ */ new Set()), this.events[e].add(t));
  }
  /**
   * 监听事件
   * @param name 事件名称
   * @param callback 事件回调
   */
  once(e, t) {
    if (e && typeof t == "function") {
      const s = (...a) => {
        t.call(void 0, ...a), this.off(e, s);
      };
      this.on(e, s);
    }
  }
  /**
   * 取消监听事件
   * @param name 事件名称
   * @param callback 事件回调
   */
  off(e, t) {
    e ? this.events[e] && (t ? this.events[e].delete(t) : this.events[e].clear(), this.events[e].size || (this.events[e] = null, delete this.events[e])) : (Object.keys(this.events).forEach((s) => {
      var a;
      (a = this.events[s]) == null || a.clear(), this.events[s] = null;
    }), this.events = {});
  }
  /**
   * 执行事件
   * @param name 事件名称
   * @param data 事件回调数据
   */
  emit(e, t) {
    var s;
    (s = this.events[e]) == null || s.forEach((a) => {
      a(t);
    });
  }
}
var Fe = Object.defineProperty, pe = (i, e, t) => e in i ? Fe(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, q = (i, e, t) => (pe(i, typeof e != "symbol" ? e + "" : e, t), t);
class ne {
  constructor(e) {
    q(this, "options", {}), Object.assign(this.options, e);
  }
  /**
   * 创建单例对象
   */
  static create(e) {
    return this.instance && this === this.instance.constructor ? this.instance : this.instance = new this(e);
  }
  /**
   * 销毁数据
   */
  destroy() {
    this.constructor.instance === this && (this.constructor.instance = null);
  }
}
q(ne, "instance", null);
class X extends ue {
  constructor(e) {
    super(), q(this, "options", {}), Object.assign(this.options, e);
  }
  /**
   * 创建单例对象
   */
  static create(e) {
    return this.instance && this === this.instance.constructor ? this.instance : this.instance = new this(e);
  }
  /**
   * 销毁数据
   */
  destroy() {
    this.off(), this.constructor.instance === this && (this.constructor.instance = null);
  }
}
q(X, "instance", null);
var Oe = Object.defineProperty, ge = (i, e, t) => e in i ? Oe(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, Re = (i, e, t) => (ge(i, e + "", t), t);
class fe extends ue {
  constructor() {
    super(), Re(this, "promise", {});
  }
  /**
   * 添加promise
   * @param name 键名
   */
  push(e, t, s) {
    this.promise[e] ? (this.promise[e].resolves.push(t), this.promise[e].rejects.push(s)) : this.promise[e] = { resolves: [t], rejects: [s] };
  }
  /**
   * 执行resolve
   * @param name 键名
   */
  resolve(e, t) {
    if (Array.isArray(e))
      e.forEach((s) => {
        this.resolve(s, t);
      });
    else if (this.promise[e]) {
      const { resolves: s, rejects: a } = this.promise[e];
      if (s.length) {
        const r = s.shift();
        a.shift(), r(t), this.emit("resolve", t);
      }
    }
  }
  /**
   * 执行reject
   * @param name 键名
   */
  reject(e, t) {
    if (Array.isArray(e))
      e.forEach((s) => {
        this.reject(s, t);
      });
    else if (this.promise[e]) {
      const { resolves: s, rejects: a } = this.promise[e];
      if (a.length) {
        const r = a.shift();
        s.shift(), r(t), this.emit("reject", t);
      }
    }
  }
  /**
   * 获取promise数量
   * @param name 键名
   */
  size(e) {
    const t = {
      reject: 0,
      resolve: 0
    };
    if (this.promise[e]) {
      const { resolves: s, rejects: a } = this.promise[e];
      Object.assign(t, {
        reject: a.length,
        resolve: s.length
      });
    }
    return t;
  }
  /**
   * 清空promise
   * @param name 键名
   */
  clear(e) {
    e ? (this.promise[e] = null, delete this.promise[e]) : this.promise = {};
  }
  /**
   * 监听事件
   */
  on(e, t) {
    super.on(e, t);
  }
  /**
   * 销毁数据
   */
  destroy() {
    this.clear(), this.off();
  }
}
var Ie = Object.defineProperty, Le = (i, e, t) => e in i ? Ie(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, U = (i, e, t) => (Le(i, typeof e != "symbol" ? e + "" : e, t), t);
class oe extends ne {
  constructor(e) {
    super(e), U(this, "plugins", /* @__PURE__ */ new Set()), U(this, "caller", null);
  }
  /**
   * 插件安装
   */
  install(e) {
    this.caller = e;
  }
  /**
   * 使用插件
   * @param plugin 插件实例
   * @returns this
   */
  use(e) {
    const t = e;
    return t && t !== this && typeof t.install == "function" && (t.install(this), this.plugins.add(t)), this;
  }
  /**
   * 卸载插件
   * @param plugin 插件实例
   */
  unuse(e) {
    e ? (e.destroy(), this.plugins.delete(e)) : (this.plugins.forEach((t) => {
      t.destroy();
    }), this.plugins.clear());
  }
  /**
   * 销毁数据
   */
  destroy() {
    super.destroy(), this.unuse();
  }
}
U(oe, "name", "BasePlugin");
class v extends X {
  constructor(e) {
    super(e), U(this, "plugins", /* @__PURE__ */ new Set()), U(this, "caller", null);
  }
  /**
   * 插件安装
   */
  install(e) {
    this.caller = e;
  }
  /**
   * 使用插件
   * @param plugin 插件实例
   * @returns plugin
   */
  use(e) {
    const t = e;
    return t && t !== this && typeof t.install == "function" && (t.install(this), this.plugins.add(t)), this;
  }
  /**
   * 卸载插件
   * @param plugin 插件实例
   */
  unuse(e) {
    e ? (e.destroy(), this.plugins.delete(e)) : (this.plugins.forEach((t) => {
      t.destroy();
    }), this.plugins.clear());
  }
  /**
   * 销毁数据
   */
  destroy() {
    super.destroy(), this.off(), this.unuse();
  }
}
U(v, "name", "Plugin");
const me = "qihuangai", ce = {
  SUCCESS: 0,
  FAIL: 1e5
}, Ee = {
  SUCCESS: "操作成功",
  FAIL: "操作失败"
};
function Z(i, e = !0) {
  const t = i.substring(0, 1), s = i.substring(1);
  return `${t.toUpperCase()}${e ? s.toLowerCase() : s}`;
}
function l(i = {}) {
  const { message: e = Ee.SUCCESS, data: t = null, code: s = ce.SUCCESS } = i;
  return {
    message: e,
    data: t,
    code: s
  };
}
function h(i = {}) {
  const { message: e = Ee.FAIL, data: t = null, code: s = ce.FAIL } = i;
  return {
    message: e,
    data: t,
    code: s
  };
}
function ae(i) {
  return /^[{]/.test(String(i));
}
function De(i) {
  return /^[[]/.test(String(i));
}
class Ne extends X {
  constructor(e) {
    super(Object.assign({}, e));
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 发送请求
   */
  async request(e) {
    return new Promise((t, s) => {
      const { url: a = "", method: r, header: n, config: C, ...S } = e || {}, { baseUrl: p = "", header: f } = this.options;
      let O = a;
      /^([\w]+?:)?\/\//i.test(a) || (O = `${p.replace(/\/+$/, "")}/${a.replace(/^\/+/, "")}`);
      const $ = {
        "Content-Type": "application/json",
        ...typeof f == "function" ? f() : f,
        ...n,
        ...C == null ? void 0 : C.header
      };
      if (typeof fetch < "u") {
        const F = {
          method: r,
          mode: "cors",
          cache: "no-cache",
          ...S,
          ...C,
          headers: $
        };
        if (F.data && typeof F.data != "string" && (F.data instanceof FormData || F.data instanceof Blob ? F.body = F.data : F.body = JSON.stringify(F.data), delete F.data), F.params) {
          let g = Object.keys(F.params).map((A) => `${A}=${F.params[A] || ""}`).join("&");
          g && (g = `${O.indexOf("?") !== -1 ? "&" : "?"}${g}`), O = `${O}${g}`;
        }
        fetch(O, F).then((g) => {
          g.json().then((A) => {
            (A == null ? void 0 : A.code) === void 0 && (A = { data: A, code: g.status }), A.code === 0 ? t(l(A)) : s(h(A));
          }).catch((A) => {
            A.code = g.status, s(h(A));
          });
        }).catch((g) => {
          s(h(g));
        });
      }
    });
  }
  /**
   * 发送POST请求
   */
  async post(e, t, s) {
    return this.request({
      url: e,
      method: "POST",
      data: t,
      config: s
    });
  }
  /**
   * 发送DELETE请求
   */
  async delete(e, t, s) {
    return this.request({
      url: e,
      method: "DELETE",
      params: t,
      config: s
    });
  }
  /**
   * 发送PUT请求
   */
  async put(e, t, s) {
    return this.request({
      url: e,
      method: "PUT",
      data: t,
      config: s
    });
  }
  /**
   * 发送GET请求
   */
  async get(e, t, s) {
    return this.request({
      url: e,
      method: "GET",
      params: t,
      config: s
    });
  }
}
var Pe = Object.defineProperty, $e = (i, e, t) => e in i ? Pe(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, Ge = (i, e, t) => ($e(i, e + "", t), t);
class x {
  constructor(e) {
    return Ge(this, "options", {}), Object.assign(this.options, e), Object.keys(this.options.data).forEach((t) => {
      this[t] = this.get(t);
    }), new Proxy(this, {
      set(t, s, a) {
        return t.options.local && t.set(s, a), Reflect.set(t, s, a);
      }
    });
  }
  static create(e) {
    return new x(e);
  }
  getKey(e) {
    const { prefix: t } = this.options;
    return `${me}_${t ? `${t}_` : ""}${String(e)}`.toUpperCase();
  }
  /**
   * 获取存储值
   * @param name data键名
   */
  get(e) {
    if (this.options.local)
      try {
        const t = this.getKey(e), s = window.localStorage.getItem(t);
        return JSON.parse(s).data;
      } catch {
        return this.options.data[e];
      }
    return this[e] || this.options.data[e];
  }
  /**
   * 设置存储值
   * @param name data键名
   * @param value 数据值
   */
  set(e, t) {
    if (this.options.local) {
      const s = this.getKey(e);
      window.localStorage.setItem(
        s,
        JSON.stringify({
          type: typeof t,
          data: t
        })
      );
    }
    this[e] = t;
  }
  /**
   * 移除存储值
   * @param name data键名
   */
  remove(e) {
    if (this.options.local) {
      const t = this.getKey(e);
      window.localStorage.removeItem(t);
    }
    this[e] = this.options.data[e];
  }
  /**
   * 清理存储值
   */
  clear() {
    Object.keys(this.options.data).forEach((e) => {
      this.remove(e);
    });
  }
}
var ye = Object.defineProperty, be = (i, e, t) => e in i ? ye(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, ve = (i, e, t) => (be(i, e + "", t), t);
class we {
  constructor() {
    ve(this, "executing", !1);
  }
  /**
   * 执行节流，在一定时间内，只能触发一次
   * @param func 要执行的回调函数
   * @param wait 延时的时间
   * @param immediate 是否立即执行
   */
  exec(e, t = 300, s = !0) {
    s ? this.executing || (this.executing = !0, typeof e == "function" && e(), setTimeout(() => {
      this.executing = !1;
    }, t)) : this.executing || (this.executing = !0, setTimeout(() => {
      this.executing = !1, typeof e == "function" && e();
    }, t));
  }
}
var He = Object.defineProperty, Be = (i, e, t) => e in i ? He(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, k = (i, e, t) => (Be(i, typeof e != "symbol" ? e + "" : e, t), t);
const re = new we();
class Ue extends X {
  /**
   * 创建WebSocket连接实例
   * @param options 选项参数
   */
  constructor(e) {
    super(Object.assign({ url: "", timeout: 5e3 }, e)), k(this, "socket", {}), k(this, "connected", !1), k(this, "heartbeat", { interval: 3e4, data: "Ping" }), k(this, "reconnectTimer", null), k(this, "heartbeatTimer", null), Object.assign(this.heartbeat, e == null ? void 0 : e.heartbeat);
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 重新建立WebSocket连接
   */
  reconnect() {
    const { timeout: e } = this.options;
    e > 0 ? (clearTimeout(this.reconnectTimer), this.reconnectTimer = setTimeout(() => {
      this.connected != null ? (this.connected = !1, this.connect()) : this.socket = null;
    }, e)) : this.connected != null ? this.connected = !1 : this.socket = null;
  }
  /**
   * 打开连接事件回调
   */
  connectCallback(e) {
    this.connected = !0, this.emit("connect", e);
  }
  /**
   * 关闭连接事件回调
   */
  closeCallback(e) {
    this.emit("close", e), re.exec(() => {
      clearTimeout(this.heartbeatTimer), this.reconnect();
    });
  }
  /**
   * 连接错误事件回调
   */
  errorCallback(e) {
    this.emit("error", e), re.exec(() => {
      clearTimeout(this.heartbeatTimer), this.reconnect();
    });
  }
  /**
   * 接收消息事件回调
   */
  messageCallback(e) {
    this.emit("message", e);
  }
  /**
   * 建立WebSocket连接
   */
  connect() {
    if (this.connected)
      return;
    const { url: e } = this.options;
    let t = null;
    typeof WebSocket < "u" ? (t = new WebSocket(e), t.addEventListener("open", this.connectCallback.bind(this)), t.addEventListener("close", this.closeCallback.bind(this)), t.addEventListener("error", this.errorCallback.bind(this)), t.addEventListener("message", this.messageCallback.bind(this)), this.socket.send = (s) => {
      t.send(s == null ? void 0 : s.data);
    }, this.socket.close = (s) => {
      t.close(s == null ? void 0 : s.code, s == null ? void 0 : s.reason);
    }) : typeof uni < "u" && typeof (uni == null ? void 0 : uni.connectSocket) < "u" && (t = uni.connectSocket({
      url: e,
      success() {
      },
      fail() {
      }
    }), t.onOpen(this.connectCallback.bind(this)), t.onClose(this.closeCallback.bind(this)), t.onError(this.errorCallback.bind(this)), t.onMessage(this.messageCallback.bind(this)), this.socket = t);
  }
  /**
   * 发送WebSocket消息
   * @param options 发送消息选项
   */
  sendMessage(e) {
    var t;
    this.emit("send", e), (t = this.socket) == null || t.send(e);
  }
  /**
   * 关闭WebSocket连接
   * @param options 关闭连接选项
   */
  closeConnect(e) {
    var t;
    this.connected = null, clearTimeout(this.heartbeatTimer), clearTimeout(this.reconnectTimer), (t = this.socket) == null || t.close(e);
  }
  /**
   * 检测WebSocket是否连接
   */
  checkConnect() {
    return !!this.connected;
  }
  /**
   * 开始发送WebSocket心跳，用以保持连接
   * @param auto 是否自动发送心跳
   */
  startHeartbeat(e = !1) {
    if (!this.connected)
      return;
    const { interval: t, data: s } = this.heartbeat;
    t > 0 && (this.heartbeatTimer = setTimeout(() => {
      var a;
      (a = this.socket) == null || a.send({
        data: s
      }), e && this.startHeartbeat(e);
    }, t));
  }
  /**
   * 监听事件
   */
  on(...e) {
    super.on.call(this, ...e);
  }
  /**
   * 销毁实例相关数据
   */
  destroy() {
    super.destroy(), this.closeConnect(), this.socket = null;
  }
}
const W = {
  CONNECT_FAIL: "设备连接失败。",
  ELEMENT_FAIL: "请设置预览标签为video。"
}, Me = {
  VIDEO: "video"
}, Q = {
  CONNECT_FAIL: 102001,
  ELEMENT_FAIL: 102002
};
var ke = Object.defineProperty, je = (i, e, t) => e in i ? ke(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, y = (i, e, t) => (je(i, typeof e != "symbol" ? e + "" : e, t), t);
class z extends v {
  constructor(e) {
    const t = Object.assign({ width: 1920, height: 1080 }, e == null ? void 0 : e.resolution);
    super(Object.assign({ rotate: 0, type: "png" }, e, { resolution: t })), y(this, "stream", null), y(this, "element", null), y(this, "deviceId", ""), y(this, "rotate", 0), y(this, "resolution", {
      width: {
        min: 640,
        ideal: 1920,
        max: 3840
      },
      height: {
        min: 480,
        ideal: 1080,
        max: 2880
      }
    }), y(this, "client", {
      width: 0,
      height: 0
    }), this.setIdealResolution(this.options.resolution), e != null && e.element && this.preview(e.element);
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 设置最佳分辨率
   */
  setIdealResolution(e) {
    if (e != null && e.width) {
      const { min: t, max: s, ideal: a } = this.resolution.width, { width: r } = e;
      this.resolution.width.ideal = r < t ? t : r > s ? s : r | 0 || a;
    }
    if (e != null && e.height) {
      const { min: t, max: s, ideal: a } = this.resolution.height, { height: r } = e;
      this.resolution.height.ideal = r < t ? t : r > s ? s : r | 0 || a;
    }
  }
  /**
   * 停止推流
   */
  async stopStream() {
    return this.stream && (this.stream.getTracks().forEach((e) => e.stop()), this.stream = null), Promise.resolve(l());
  }
  /**
   * 开始推流
   * @param deviceId 设备ID
   */
  async startStream(e) {
    if (e && (this.deviceId = e), this.element)
      try {
        const t = await navigator.mediaDevices.getUserMedia({
          video: this.deviceId ? {
            deviceId: this.deviceId,
            ...this.resolution
          } : this.resolution
        });
        return this.stream = t, this.element.srcObject = this.stream, Promise.resolve(l());
      } catch {
        return Promise.reject(h({ message: W.CONNECT_FAIL, code: Q.CONNECT_FAIL }));
      }
    return Promise.reject(h({ message: W.ELEMENT_FAIL, code: Q.ELEMENT_FAIL }));
  }
  /**
   * 相机内容预览
   * @param element 预览元素
   */
  async preview(e) {
    var t;
    return e && (typeof e == "string" && (e = document.querySelector(e)), this.element !== e && ((t = e == null ? void 0 : e.tagName) == null ? void 0 : t.toLowerCase()) === Me.VIDEO) ? (this.element && (this.element.srcObject = null), e.style.maxWidth = "none", e.style.maxHeight = "none", this.element = e, this.client = {
      width: e.clientWidth,
      height: e.clientHeight
    }, this.switchRotate(this.options.rotate)) : this.startStream();
  }
  /**
   * 切换画面角度
   * @param rotate 旋转角度，必须是90的整数倍
   */
  async switchRotate(e = 0) {
    if (e = Number(e > 360 || e < -360 ? e % 360 : e) | 0, this.rotate = e % 90 === 0 ? e : 0, this.element) {
      const { element: t } = this;
      if (t.style.transform = `rotate(${this.rotate}deg)`, t.style.transformOrigin = "center", t.style.width = "100%", t.style.height = "100%", this.rotate % 90 === 0 && (this.rotate / 90 + 1) % 2 === 0) {
        const { width: s, height: a } = this.client;
        let r = "center";
        switch (this.rotate) {
          case -90:
          case 270:
            r = `center ${a / 2}px`;
            break;
          case -270:
          case 90:
            r = `${s / 2}px center`;
        }
        t.style.transformOrigin = r, t.style.width = `${a}px`, t.style.height = `${s}px`;
      }
    }
    return await this.stopStream(), this.startStream();
  }
  /**
   * 切换分辨率
   * @param res 分辨率
   */
  async switchResolution(e) {
    return this.setIdealResolution(e), await this.stopStream(), this.startStream();
  }
  /**
   * 切换摄像头设备
   * @param deviceId 设备ID
   */
  async switchDevice(e) {
    return await this.stopStream(), this.startStream(e);
  }
  /**
   * 获取摄像头列表
   */
  async getDeviceList() {
    const e = await navigator.mediaDevices.enumerateDevices();
    return l({ data: e.filter(({ kind: t }) => t === "videoinput") });
  }
  /**
   * 视频截图
   * @description 截图实际尺寸和摄像头分辨率有关系
   */
  async screenshot() {
    if (this.element) {
      const e = this.element.style.objectFit === "cover", t = document.createElement("canvas"), s = t.getContext("2d"), { clientWidth: a, clientHeight: r, videoHeight: n, videoWidth: C } = this.element;
      let S = C, p = n, f = 0, O = 0;
      if (e) {
        const F = C / n, g = a / r;
        F > g ? (p = n, S = a * (p / r), f = (C - S) / 2, O = 0) : (S = C, p = r * (S / a), f = 0, O = (n - p) / 2);
      }
      t.width = S, t.height = p, (this.rotate / 90 + 1) % 2 === 0 ? (t.width = p, t.height = S, s.translate(t.width / 2, t.height / 2), s.rotate(this.rotate * Math.PI / 180), s.translate(-t.height / 2, -t.width / 2)) : (s.translate(t.width / 2, t.height / 2), s.rotate(this.rotate * Math.PI / 180), s.translate(-t.width / 2, -t.height / 2)), s.drawImage(this.element, f, O, S, p, 0, 0, S, p);
      const $ = t.toDataURL(`image/${this.options.type}`, 1);
      return Promise.resolve(l({ data: $ }));
    }
    return Promise.reject(h({ message: W.ELEMENT_FAIL, code: Q.ELEMENT_FAIL }));
  }
  /**
   * 销毁实例
   */
  destroy() {
    super.destroy(), this.stopStream(), this.element && (this.element.srcObject = null, this.element = null);
  }
}
y(z, "name", "CameraEngine");
y(z, "MSG", W);
var xe = Object.defineProperty, Ke = (i, e, t) => e in i ? xe(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, ee = (i, e, t) => (Ke(i, typeof e != "symbol" ? e + "" : e, t), t);
class Te extends v {
  constructor(e) {
    super(Object.assign({}, e)), ee(this, "camera", null), ee(this, "store", null);
    const { store: t, ...s } = this.options;
    this.camera = z.create(s), this.store = x.create({
      ...t,
      prefix: `${(t == null ? void 0 : t.prefix) || ""}_face`,
      data: {
        front: "",
        left: "",
        right: ""
      }
    });
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 开始拍照
   * @param params 参数
   */
  async start(e) {
    const t = await this.camera.screenshot(), s = e != null && e.pos ? e.pos : "front";
    return this.store[s] = t.data, t;
  }
  destroy() {
    super.destroy(), this.camera.destroy(), this.camera = null;
  }
}
ee(Te, "name", "FaceEngine");
const Ve = {
  CONNECT: "connect",
  START: "start",
  STOP: "stop",
  DATA: "data",
  END: "end",
  REPORT: "report"
}, R = {
  left: "Zuo",
  right: "You"
}, te = {
  left: "左手",
  right: "右手"
}, o = {
  LEFT: "left",
  RIGHT: "right",
  [te.left]: "left",
  [te.right]: "right"
}, We = "TY-", E = {
  SERVER_CONNECT_SUCCESS: "服务已连接。",
  SERVER_CONNECT_FAIL: "未连接服务或连接失败！",
  SERVER_CONNECT_BREAK: "服务已断开连接。",
  CONNECT_SUCCESS: "脉诊仪已连接。",
  CONNECT_FAIL: "脉诊仪连接失败，请重启脉诊仪后再试！",
  CONNECT_BREAK: "脉诊仪断开连接，请联系工作人员！",
  CONNECT_ERROR: "脉诊仪异常，请重启脉诊仪！",
  INIT_SUCCESS: "初始化鉴权成功。",
  INIT_FAIL: "初始化鉴权失败！",
  COM_NOT_SELECT: "脉诊仪没有连接COM端口，请连接端口再启动脉诊仪！",
  COM_CHECK_FAIL: "亲，COM口打开失败，不能开始测量。请关闭占用程序或重启脉诊仪后重新点击开始按钮！",
  NEED_RESTART: "亲，需要重启脉诊仪，不能开始测量。请重启脉诊仪后再点击开始按钮！",
  NEED_AUTH: "请先完成初始化，并通过鉴权。",
  UPLOADING: "上传数据中。",
  UPLOAD_FAIL: "上传数据失败！",
  UPLOAD_SUCCESS: "上传数据成功。",
  CLOSE_SUCCESS: "脉诊仪已断开连接。",
  CLOSE_FAIL: "脉诊已断开连接失败！",
  START_SUCCESS: "现在开始测脉，请保持安静。",
  START_FAIL: "脉诊仪启动失败，请重启脉诊仪后再点击开始按钮！",
  STOP_SUCCESS: "脉诊仪已停止。",
  STOP_FAIL: "脉诊仪停止失败，请重启脉诊仪后再试！",
  START_DATA_SUCCESS: "脉诊仪流水图注册成功。",
  START_DATA_FAIL: "脉诊仪流水图注册失败，请重启脉诊仪后再试！",
  STOP_DATA_SUCCESS: "脉诊仪流水图取消成功。",
  STOP_DATA_FAIL: "脉诊仪流水图取消失败，请重启脉诊仪后再试！",
  GET_REPORT_SUCCESS: "获取报告成功。",
  GET_REPORT_FAIL: "未收到脉诊仪上报的结果！",
  GET_REPORT_TIMEOUT: "脉诊仪返回报告数据超时，请重新测脉！",
  SWITCH_SINGLE: "已切换脉诊仪单手模式。",
  SWITCH_BOTH: "已切换脉诊仪双手模式。",
  SWITCH_LEFT: "已切换左手测脉。",
  SWITCH_RIGHT: "已切换右手测脉。",
  SUPPORT_SINGLE: "仅单手模式支持。",
  SUPPORT_BOTH: "仅双手模式支持。",
  NOT_OPERATE: "脉诊仪不能正常使用，请联系工作人员。",
  POSITION_INVALID: "您的测脉位置需要调整，请联系工作人员！",
  NETWORK_FAIL: "网络连接失败！",
  GET_LAUNCH_PATH_FAIL: "获取启动目录失败！",
  GET_SESSION_FAIL: "获取SESSION失败！",
  GET_COM_FAIL: "未检测到脉诊仪设备COM口，请检查脉诊仪是否正常连接！",
  MERGE_FAIL: "双手脉合异常，请重试！"
}, I = {
  LEFT: R.left,
  RIGHT: R.right
}, u = {
  INIT: "Init",
  START: "Start",
  STOP: "Stop",
  CONNECT: "ConnectCom",
  CLOSE: "CloseCom",
  DATA: "SurfaceData",
  STOP_DATA: "stopData",
  GET_REPORT: "GetResult",
  GET_SESSION: "GetSession",
  CHECK_COM: "CheckCom",
  GET_COM: "GetCom",
  SERVER_CONNECT: "ServerConnect",
  GET_LAUNCH_PATH: "GetStartRunPath",
  EXIT: "Exit",
  END: "End",
  PING: "Ping",
  PONG: "Pong"
}, T = {
  SUCCESS: "OK",
  FAIL: "Fail",
  START: "Have",
  END: "No"
}, c = {
  START_LEFT: `${u.START}_${I.LEFT}`,
  START_RIGHT: `${u.START}_${I.RIGHT}`,
  STOP_LEFT: `${u.STOP}_${I.LEFT}`,
  STOP_RIGHT: `${u.STOP}_${I.RIGHT}`,
  CONNECT_LEFT: `${u.CONNECT}_${I.LEFT}`,
  CONNECT_RIGHT: `${u.CONNECT}_${I.RIGHT}`,
  CLOSE_LEFT: `${u.CLOSE}_${I.LEFT}`,
  CLOSE_RIGHT: `${u.CLOSE}_${I.RIGHT}`,
  DATA_LEFT: `${u.DATA}_${I.LEFT}`,
  DATA_RIGHT: `${u.DATA}_${I.RIGHT}`,
  STOP_DATA_LEFT: `${u.STOP_DATA}_${I.LEFT}`,
  STOP_DATA_RIGHT: `${u.STOP_DATA}_${I.RIGHT}`,
  GET_REPORT_LEFT: `${u.GET_REPORT}_${I.LEFT}`,
  GET_REPORT_RIGHT: `${u.GET_REPORT}_${I.RIGHT}`
}, D = {
  DEVEICE_DATA: "deviceData",
  RESULT_DATA: "resultData",
  DATA: "surfaceData",
  DATA_LEFT: `surfaceData_${R.left}`,
  DATA_RIGHT: `surfaceData_${R.right}`,
  MSG_DATA: "messageData"
}, d = {
  INIT_SUCCESS: `${u.INIT}:${T.SUCCESS}`,
  INIT_FAIL: `${u.INIT}:${T.FAIL}`,
  START_SUCCESS: `${u.START}:${T.SUCCESS}`,
  START_FAIL: `${u.START}:${T.FAIL}`,
  START_LEFT_SUCCESS: `${c.START_LEFT}:${T.SUCCESS}`,
  START_LEFT_FAIL: `${c.START_LEFT}:${T.FAIL}`,
  START_RIGHT_SUCCESS: `${c.START_RIGHT}:${T.SUCCESS}`,
  START_RIGHT_FAIL: `${c.START_RIGHT}:${T.FAIL}`,
  STOP_SUCCESS: `${u.STOP}:${T.SUCCESS}`,
  STOP_FAIL: `${u.STOP}:${T.FAIL}`,
  STOP_LEFT_SUCCESS: `${c.STOP_LEFT}:${T.SUCCESS}`,
  STOP_LEFT_FAIL: `${c.STOP_LEFT}:${T.FAIL}`,
  STOP_RIGHT_SUCCESS: `${c.STOP_RIGHT}:${T.SUCCESS}`,
  STOP_RIGHT_FAIL: `${c.STOP_RIGHT}:${T.FAIL}`,
  CONNECT_SUCCESS: `${u.CONNECT}:${T.SUCCESS}`,
  CONNECT_FAIL: `${u.CONNECT}:${T.FAIL}`,
  CONNECT_LEFT_SUCCESS: `${c.CONNECT_LEFT}:${T.SUCCESS}`,
  CONNECT_LEFT_FAIL: `${c.CONNECT_LEFT}:${T.FAIL}`,
  CONNECT_RIGHT_SUCCESS: `${c.CONNECT_RIGHT}:${T.SUCCESS}`,
  CONNECT_RIGHT_FAIL: `${c.CONNECT_RIGHT}:${T.FAIL}`,
  CLOSE_LEFT_SUCCESS: `${c.CLOSE_LEFT}:${T.SUCCESS}`,
  CLOSE_LEFT_FAIL: `${c.CLOSE_LEFT}:${T.FAIL}`,
  CLOSE_RIGHT_SUCCESS: `${c.CLOSE_RIGHT}:${T.SUCCESS}`,
  CLOSE_RIGHT_FAIL: `${c.CLOSE_RIGHT}:${T.FAIL}`,
  DATA_SUCCESS: `${u.DATA}:${T.SUCCESS}`,
  DATA_FAIL: `${u.DATA}:${T.FAIL}`,
  DATA_LEFT_SUCCESS: `${c.DATA_LEFT}:${T.SUCCESS}`,
  DATA_LEFT_FAIL: `${c.DATA_LEFT}:${T.FAIL}`,
  DATA_RIGHT_SUCCESS: `${c.DATA_RIGHT}:${T.SUCCESS}`,
  DATA_RIGHT_FAIL: `${c.DATA_RIGHT}:${T.FAIL}`,
  GET_REPORT_SUCCESS: `${u.GET_REPORT}:${T.SUCCESS}`,
  GET_REPORT_FAIL: `${u.GET_REPORT}:${T.FAIL}`,
  GET_REPORT_LEFT_SUCCESS: `${c.GET_REPORT_LEFT}:${T.SUCCESS}`,
  GET_REPORT_LEFT_FAIL: `${c.GET_REPORT_LEFT}:${T.FAIL}`,
  GET_REPORT_RIGHT_SUCCESS: `${c.GET_REPORT_RIGHT}:${T.SUCCESS}`,
  GET_REPORT_RIGHT_FAIL: `${c.GET_REPORT_RIGHT}:${T.FAIL}`,
  CHECK_COM_SUCCESS: `${u.CHECK_COM}:${T.SUCCESS}`,
  CHECK_COM_FAIL: `${u.CHECK_COM}:${T.FAIL}`
}, _ = {
  SERVER_CONNECT_FAIL: 101001,
  SERVER_CONNECT_BREAK: 101002,
  COM_NOT_SELECT: 101003,
  COM_CHECK_FAIL: 101004,
  CONNECT_FAIL: 101005,
  CONNECT_BREAK: 101006,
  CONNECT_ERROR: 101007,
  NEED_RESTART: 101008,
  NEED_AUTH: 101009,
  NOT_OPERATE: 101010,
  POSITION_INVALID: 101011,
  START_FAIL: 101012,
  STOP_FAIL: 101013,
  START_DATA_FAIL: 101014,
  GET_REPORT_FAIL: 101015,
  NETWORK_FAIL: 101016,
  GET_REPORT_TIMEOUT: 101017,
  GET_LAUNCH_PATH_FAIL: 101018,
  GET_SESSION_FAIL: 101019,
  GET_COM_FAIL: 101020,
  MERGE_FAIL: 101021
};
var Je = Object.defineProperty, qe = (i, e, t) => e in i ? Je(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, j = (i, e, t) => (qe(i, typeof e != "symbol" ? e + "" : e, t), t);
const Xe = new RegExp(
  `^(${u.START}|${u.STOP}|${u.DATA}|${u.GET_REPORT})`,
  "i"
), ze = new RegExp(
  `^(${u.START}|${u.CHECK_COM}|${u.GET_REPORT})`,
  "i"
), Ye = new RegExp(
  `^\\{"type":"(${D.DEVEICE_DATA}|${D.RESULT_DATA}|${D.MSG_DATA})"`,
  "i"
);
class se extends v {
  constructor(e) {
    super(Object.assign({}, e)), j(this, "caller", null), j(this, "promises", []), j(this, "messages", /* @__PURE__ */ new Set()), j(this, "timer", {
      [o.LEFT]: null,
      [o.RIGHT]: null
    });
  }
  install(e) {
    var s, a;
    super.install(e);
    const t = new Ue({
      url: this.options.url,
      timeout: (s = this.caller.options) == null ? void 0 : s.timeout,
      heartbeat: { interval: (a = this.caller.options) == null ? void 0 : a.heartbeat, data: u.PING }
    });
    this.caller.socket = t, t.on("connect", this.onConnect.bind(this)), t.on("close", this.onClose.bind(this)), t.on("message", this.onMessage.bind(this)), t.on("send", this.onSend.bind(this)), t.connect();
  }
  /**
   * 规范数据返回
   */
  dataAdapter(e) {
    const t = this.caller.position, s = this.caller.single;
    let a = {};
    if (ae(e)) {
      const { type: r, data: n } = JSON.parse(e);
      if (a = {
        type: r
      }, ae(n)) {
        const C = JSON.parse(n);
        !C.type && !C.data ? r.endsWith(R.left) ? a.payload = {
          pos: o.LEFT,
          data: n
        } : r.endsWith(R.right) ? a.payload = {
          pos: o.RIGHT,
          data: n
        } : a.payload = {
          pos: t,
          data: n
        } : a.payload = {
          pos: o[C.type],
          data: C.data
        };
      } else De(n) ? r.endsWith(R.left) ? a.payload = {
        pos: o.LEFT,
        data: n
      } : r.endsWith(R.right) ? a.payload = {
        pos: o.RIGHT,
        data: n
      } : a.payload = {
        pos: t,
        data: n
      } : a.payload = {
        data: n
      };
    } else if (s && Xe.test(e)) {
      const [r, n] = e.split(":");
      a = {
        type: `${Z(r, !1)}_${R[t]}:${n}`
      };
    } else {
      const [r, n = ""] = e.split(":");
      [
        T.SUCCESS,
        T.FAIL,
        T.START,
        T.END
      ].includes(n) ? a = {
        type: e
      } : a = {
        type: r,
        payload: {
          data: n
        }
      };
    }
    return a;
  }
  /**
   * 获取状态码
   */
  msgToCode(e = "") {
    return e.includes("上传数据成功") ? 0 : e.includes("未收到脉诊仪上报的结果") ? _.GET_REPORT_FAIL : e.includes("您的测脉位置需要调整") ? _.POSITION_INVALID : e.includes("脉诊仪断开连接") ? _.CONNECT_BREAK : e.includes("脉诊仪异常") ? _.CONNECT_ERROR : e.includes("网络连接失败") ? _.NETWORK_FAIL : e.includes("双手脉合") ? _.MERGE_FAIL : e === E.GET_REPORT_TIMEOUT ? _.GET_REPORT_TIMEOUT : -1;
  }
  /**
   * 解析socket消息
   */
  parseMessage(e) {
    var n, C, S, p, f, O, $, F, g, A, K, b, V, M;
    const t = this.caller.promise, s = this.dataAdapter(e.data), a = this.caller.position, r = this.caller.single;
    switch (s.type) {
      case d.START_LEFT_SUCCESS:
      case d.START_RIGHT_SUCCESS:
        this.promises = [];
        break;
      case d.STOP_LEFT_SUCCESS:
        t.resolve(
          c.STOP_LEFT,
          l({ message: E.STOP_SUCCESS, data: { pos: o.LEFT } })
        );
        break;
      case d.STOP_LEFT_FAIL:
        t.reject(
          c.STOP_LEFT,
          h({
            message: E.STOP_FAIL,
            data: { pos: o.LEFT },
            code: _.STOP_FAIL
          })
        );
        break;
      case d.STOP_RIGHT_SUCCESS:
        t.resolve(
          c.STOP_RIGHT,
          l({ message: E.STOP_SUCCESS, data: { pos: o.RIGHT } })
        );
        break;
      case d.STOP_RIGHT_FAIL:
        t.reject(
          c.STOP_RIGHT,
          h({
            message: E.STOP_FAIL,
            data: { pos: o.RIGHT },
            code: _.STOP_FAIL
          })
        );
        break;
      case d.CONNECT_LEFT_SUCCESS:
        t.resolve(
          c.CONNECT_LEFT,
          l({ message: E.CONNECT_SUCCESS, data: { pos: o.LEFT } })
        );
        break;
      case d.CONNECT_LEFT_FAIL:
        t.reject(
          c.CONNECT_LEFT,
          h({
            message: E.CONNECT_FAIL,
            data: { pos: o.LEFT },
            code: _.CONNECT_FAIL
          })
        );
        break;
      case d.CONNECT_RIGHT_SUCCESS:
        t.resolve(
          c.CONNECT_RIGHT,
          l({ message: E.CONNECT_SUCCESS, data: { pos: o.RIGHT } })
        );
        break;
      case d.CONNECT_RIGHT_FAIL:
        t.reject(
          c.CONNECT_RIGHT,
          h({
            message: E.CONNECT_FAIL,
            data: { pos: o.RIGHT },
            code: _.CONNECT_FAIL
          })
        );
        break;
      case d.CLOSE_LEFT_SUCCESS:
      case d.CLOSE_LEFT_FAIL:
        t.resolve(
          c.CLOSE_LEFT,
          l({ message: E.CLOSE_SUCCESS, data: { pos: o.LEFT } })
        );
        break;
      case d.CLOSE_RIGHT_SUCCESS:
      case d.CLOSE_RIGHT_FAIL:
        t.resolve(
          c.CLOSE_RIGHT,
          l({ message: E.CLOSE_SUCCESS, data: { pos: o.RIGHT } })
        );
        break;
      case d.DATA_LEFT_SUCCESS:
        t.resolve(
          c.DATA_LEFT,
          l({ message: E.START_DATA_SUCCESS, data: { pos: o.LEFT } })
        ), t.resolve(
          c.STOP_DATA_LEFT,
          l({ message: E.STOP_DATA_SUCCESS, data: { pos: o.LEFT } })
        );
        break;
      case d.DATA_LEFT_FAIL:
        t.reject(
          c.DATA_LEFT,
          h({
            message: E.START_DATA_FAIL,
            data: { pos: o.LEFT },
            code: _.START_DATA_FAIL
          })
        );
        break;
      case d.DATA_RIGHT_SUCCESS:
        t.resolve(
          c.DATA_RIGHT,
          l({ message: E.START_DATA_SUCCESS, data: { pos: o.RIGHT } })
        ), t.resolve(
          c.STOP_DATA_RIGHT,
          l({ message: E.STOP_DATA_SUCCESS, data: { pos: o.RIGHT } })
        );
        break;
      case d.DATA_RIGHT_FAIL:
        t.reject(
          c.DATA_RIGHT,
          h({
            message: E.START_DATA_FAIL,
            data: { pos: o.RIGHT },
            code: _.START_DATA_FAIL
          })
        );
        break;
      case d.GET_REPORT_LEFT_FAIL:
        t.reject(
          c.GET_REPORT_LEFT,
          h({
            message: E.GET_REPORT_FAIL,
            data: { pos: o.LEFT },
            code: _.GET_REPORT_FAIL
          })
        );
        break;
      case d.GET_REPORT_RIGHT_FAIL:
        t.reject(
          c.GET_REPORT_RIGHT,
          h({
            message: E.GET_REPORT_FAIL,
            data: { pos: o.RIGHT },
            code: _.GET_REPORT_FAIL
          })
        );
        break;
      case d.INIT_SUCCESS:
        t.resolve(u.INIT, l({ message: E.INIT_SUCCESS }));
        break;
      case d.INIT_FAIL:
        t.reject(u.INIT, h({ message: E.INIT_FAIL }));
        break;
      case u.GET_SESSION:
        (C = (n = s.payload) == null ? void 0 : n.data) != null && C.length ? t.resolve(u.GET_SESSION, l({ data: s.payload.data })) : t.reject(
          u.GET_SESSION,
          h({ message: E.GET_SESSION_FAIL, code: _.GET_SESSION_FAIL })
        );
        break;
      case u.GET_LAUNCH_PATH:
        (p = (S = s.payload) == null ? void 0 : S.data) != null && p.length ? t.resolve(u.GET_LAUNCH_PATH, l({ data: s.payload.data })) : t.reject(
          u.GET_LAUNCH_PATH,
          h({ message: E.GET_LAUNCH_PATH_FAIL, code: _.GET_LAUNCH_PATH_FAIL })
        );
        break;
      case u.GET_COM:
        (O = (f = s.payload) == null ? void 0 : f.data) != null && O.length ? t.resolve(
          u.GET_COM,
          l({
            data: s.payload.data.split(",")
          })
        ) : t.reject(
          u.GET_COM,
          h({ message: E.GET_COM_FAIL, code: _.GET_COM_FAIL })
        );
        break;
      case D.DATA:
      case D.DATA_LEFT:
      case D.DATA_RIGHT:
        this.caller.emit("data", s.payload);
        break;
      case D.DEVEICE_DATA:
        (F = ($ = s.payload) == null ? void 0 : $.data) != null && F.startsWith(We) && (t.resolve(
          u.CHECK_COM,
          l({
            data: {
              deviceId: s.payload.data
            }
          })
        ), r ? t.resolve(
          a === o.LEFT ? c.START_LEFT : c.START_RIGHT,
          l({
            data: {
              pos: a,
              deviceId: s.payload.data
            },
            message: E.START_SUCCESS
          })
        ) : (g = s.payload) != null && g.pos && t.resolve(
          ((A = s.payload) == null ? void 0 : A.pos) === o.LEFT ? c.START_LEFT : c.START_RIGHT,
          l({
            data: {
              pos: (K = s.payload) == null ? void 0 : K.pos,
              deviceId: s.payload.data
            },
            message: E.START_SUCCESS
          })
        ));
        break;
      case D.MSG_DATA:
        {
          const L = ((b = s.payload) == null ? void 0 : b.data) || "", w = this.msgToCode(L);
          if (w !== -1) {
            const N = new Promise((H, Y) => {
              t.push(u.END, H, Y);
            }), G = ((V = s.payload) == null ? void 0 : V.pos) || a;
            this.timer[G] != null && (clearTimeout(this.timer[G]), this.timer[G] = null), this.timer[G] = setTimeout(() => {
              t.resolve(u.END, {
                [G]: { data: w === 0 ? "{}" : "", message: L, code: w }
              }), this.timer[G] = null;
            }, 1e3), r ? N.then((H) => {
              this.caller.emit("end", H);
            }) : (this.promises.push(N), this.promises.length >= 2 && (Promise.all(this.promises).then(([H, Y]) => {
              this.caller.emit("end", Object.assign({}, H, Y));
            }), this.promises = []));
          } else {
            const N = t.size(c.START_RIGHT).reject ? o.RIGHT : o.LEFT;
            L.includes("COM口打开失败") ? (t.reject(
              u.CHECK_COM,
              h({ message: E.COM_CHECK_FAIL, code: _.COM_CHECK_FAIL })
            ), t.reject(
              [c.START_LEFT, c.START_RIGHT],
              h({ message: E.COM_CHECK_FAIL, data: { pos: N }, code: _.COM_CHECK_FAIL })
            )) : L.includes("需要重启脉诊仪") ? (t.reject(
              u.CHECK_COM,
              h({ message: E.NEED_RESTART, code: _.NEED_RESTART })
            ), t.reject(
              [c.START_LEFT, c.START_RIGHT],
              h({ message: E.NEED_RESTART, data: { pos: N }, code: _.NEED_RESTART })
            )) : L.includes("请先完成初始化") ? t.reject(
              [
                c.START_LEFT,
                c.START_RIGHT,
                c.CONNECT_LEFT,
                c.CONNECT_RIGHT
              ],
              h({ message: E.NEED_AUTH, data: { pos: N }, code: _.NEED_AUTH })
            ) : L.includes("脉诊仪不能正常使用") && t.reject(
              [c.START_LEFT, c.START_RIGHT],
              h({ message: E.NOT_OPERATE, data: { pos: N }, code: _.NOT_OPERATE })
            );
          }
        }
        break;
      case D.RESULT_DATA:
        setTimeout(() => {
          var L;
          [o.LEFT, o.RIGHT].includes((L = s.payload) == null ? void 0 : L.pos) && t.resolve(u.END, { [s.payload.pos]: { data: s.payload.data } });
        }, 100), t.resolve(
          ((M = s.payload) == null ? void 0 : M.pos) === o.LEFT ? c.GET_REPORT_LEFT : c.GET_REPORT_RIGHT,
          l({
            data: s.payload,
            message: E.GET_REPORT_SUCCESS
          })
        ), this.caller.emit("report", s.payload);
        break;
      case u.PONG:
        this.caller.socket.startHeartbeat();
        break;
    }
  }
  /**
   * 监听socket消息发送
   */
  onSend(e) {
    typeof e.data == "string" && ze.test(e.data) && this.messages.clear();
  }
  /**
   * 监听socket消息接收
   */
  onMessage(e) {
    typeof e.data == "string" && Ye.test(e.data) ? this.messages.has(e.data) || (this.messages.add(e.data), this.parseMessage(e)) : this.parseMessage(e);
  }
  /**
   * 监听socket连接
   */
  onConnect() {
    this.caller.socket.startHeartbeat(), this.caller.promise.resolve(u.SERVER_CONNECT, null), this.caller.emit("server", l({ message: E.SERVER_CONNECT_SUCCESS }));
  }
  /**
   * 监听socket断开
   */
  onClose() {
    this.caller.emit(
      "server",
      h({ message: E.SERVER_CONNECT_BREAK, code: _.SERVER_CONNECT_BREAK })
    );
  }
}
j(se, "name", "ServerPlugin");
var Qe = Object.defineProperty, Ze = (i, e, t) => e in i ? Qe(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, P = (i, e, t) => (Ze(i, typeof e != "symbol" ? e + "" : e, t), t);
class m extends v {
  /**
   * 创建脉诊实例
   * @param options 选项参数
   */
  constructor(e) {
    super(
      Object.assign(
        { serverUrl: "ws://127.0.0.1:5885", single: !0, heartbeat: 3e4, timeout: 5e3, waittime: 115e3 },
        e
      )
    ), P(this, "socket", null), P(this, "promise", null), P(this, "position", o.LEFT), P(this, "single", !0), P(this, "waiting", {
      [o.LEFT]: null,
      [o.RIGHT]: null
    }), P(this, "port", {
      single: "",
      [o.LEFT]: "",
      [o.RIGHT]: ""
    }), this.promise = new fe(), this.promise.on("reject", (t) => {
      this.emit("error", t);
    }), this.on("end", () => {
      this.waiting[o.LEFT] = null, this.waiting[o.RIGHT] = null;
    }), this.use(se.create({ url: this.options.serverUrl })), this.single = this.options.single, typeof this.single == "string" && this.switchPosition(this.position = this.single);
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 检测是否是仅支持模式
   * @param single 是否仅支持单手模式
   */
  async checkSupportModel(e = !1) {
    if (e && !this.single)
      return Promise.reject(h({ message: E.SUPPORT_SINGLE }));
    if (!e && this.single)
      return Promise.reject(h({ message: E.SUPPORT_BOTH }));
  }
  /**
   * 获取有效的位置
   * @param pos 脉诊仪位置
   */
  getPosition(e) {
    return !e && typeof this.single == "string" && (e = this.single), [o.LEFT, o.RIGHT].includes(e) || (e = o.LEFT), e;
  }
  /**
   * 检测测脉是否超时
   * @param pos 脉诊仪位置
   */
  checkTimeout(e) {
    this.waiting[e] >= 0 ? setTimeout(() => {
      this.waiting[e] != null && (this.waiting[e] -= 1e3, this.checkTimeout(e));
    }, 1e3) : this.waiting[e] < 0 && (this.plugins.forEach((t) => {
      t.constructor.name === se.name && t.onMessage({
        data: JSON.stringify({
          type: D.MSG_DATA,
          data: this.single ? E.GET_REPORT_TIMEOUT : JSON.stringify({
            type: te[e],
            data: E.GET_REPORT_TIMEOUT
          })
        })
      });
    }), this.waiting[e] = null);
  }
  /**
   * 检测服务是否连接
   * @param wait 是否等待服务连接后
   */
  async checkServerConnect(e = !1) {
    var t, s;
    if (e)
      (t = this.socket) != null && t.checkConnect() || await new Promise((a, r) => {
        this.promise.push(u.SERVER_CONNECT, a, r);
      });
    else if (!((s = this.socket) != null && s.checkConnect()))
      return Promise.reject(
        h({ message: E.SERVER_CONNECT_FAIL, code: _.SERVER_CONNECT_FAIL })
      );
    return Promise.resolve(l({ message: E.SERVER_CONNECT_SUCCESS }));
  }
  /**
   * 检测是否是单设备检测模式
   */
  checkSingleMode() {
    return !!this.single;
  }
  /**
   * 检测脉诊仪是否连接
   * @param pos 脉诊仪位置
   */
  async checkConnect(e) {
    if (this.single) {
      if (!this.port.single)
        return Promise.reject(
          h({
            message: E.COM_NOT_SELECT,
            data: { pos: this.position },
            code: _.COM_NOT_SELECT
          })
        );
    } else if (e) {
      if (!this.port[e])
        return Promise.reject(
          h({ message: E.COM_NOT_SELECT, data: { pos: e }, code: _.COM_NOT_SELECT })
        );
    } else {
      if (!this.port[o.LEFT])
        return Promise.reject(
          h({
            message: E.COM_NOT_SELECT,
            data: { pos: o.LEFT },
            code: _.COM_NOT_SELECT
          })
        );
      if (!this.port[o.RIGHT])
        return Promise.reject(
          h({
            message: E.COM_NOT_SELECT,
            data: { pos: o.RIGHT },
            code: _.COM_NOT_SELECT
          })
        );
    }
    return Promise.resolve(l({ message: E.CONNECT_SUCCESS }));
  }
  /**
   * 切换脉诊仪启动模式
   * @param single false单手模式，true双手模式
   */
  async switchSingleMode(e = !0) {
    return this.single = e, new Promise((t) => {
      t(l({ message: e ? E.SWITCH_SINGLE : E.SWITCH_BOTH }));
    });
  }
  /**
   * 切换脉诊仪左右手，仅单手模式支持
   * @param pos 脉诊仪位置
   */
  async switchPosition(e) {
    return this.checkSupportModel(!0), new Promise((t) => {
      this.position = this.getPosition(e), t(
        l({
          message: this.position === o.LEFT ? E.SWITCH_LEFT : E.SWITCH_RIGHT
        })
      );
    });
  }
  /**
   * 初始化鉴权
   */
  async initAuth() {
    return await this.checkServerConnect(), new Promise((e, t) => {
      this.promise.push(u.INIT, e, t), this.socket.sendMessage({
        data: u.INIT
      });
    });
  }
  /**
   * 连接脉诊仪
   * @param com COM口编号
   * @param pos 脉诊仪位置
   */
  async connect(e, t) {
    return await this.checkServerConnect(), new Promise((s, a) => {
      if (this.single) {
        t && this.switchPosition(t), this.port.single = e, s(l({ message: E.CONNECT_SUCCESS, data: { pos: this.position } }));
        return;
      }
      const r = this.getPosition(t);
      this.port[r] = e;
      const n = [u.CONNECT, R[r]];
      this.promise.push(n.join("_"), s, a), this.socket.sendMessage({
        data: `${n.join("_")}:${Z(e)}`
      });
    });
  }
  /**
   * 连接左手脉诊仪，仅双手模式支持
   * @param com COM口编号
   */
  async connectLeft(e) {
    return await this.checkSupportModel(), await this.connect(e, o.LEFT);
  }
  /**
   * 连接右手脉诊仪，仅双手模式支持
   * @param com COM口编号
   */
  async connectRight(e) {
    return await this.checkSupportModel(), await this.connect(e, o.RIGHT);
  }
  /**
   * 断开脉诊仪连接
   * @param pos 脉诊仪位置
   */
  async disconnect(e) {
    return await this.checkServerConnect(), new Promise((t, s) => {
      if (this.single) {
        this.port.single = "", t(l({ message: E.CLOSE_SUCCESS, data: { pos: this.position } }));
        return;
      }
      const a = this.getPosition(e);
      this.port[a] = "";
      const r = [u.CLOSE, R[a]];
      this.promise.push(r.join("_"), t, s), this.socket.sendMessage({
        data: r.join("_")
      });
    });
  }
  /**
   * 断开左手脉诊仪连接，仅双手模式支持
   */
  async disconnectLeft() {
    return await this.checkSupportModel(), await this.disconnect(o.LEFT);
  }
  /**
   * 断开右手脉诊仪连接，仅双手模式支持
   */
  async disconnectRight() {
    return await this.checkSupportModel(), await this.disconnect(o.RIGHT);
  }
  /**
   * 启动脉诊仪
   * @param uid 用户ID
   * @param pos 脉诊仪位置
   */
  async start(e, t) {
    await this.checkServerConnect(), await this.checkConnect(t);
    const s = this.getPosition(this.single ? this.position : t), a = new Promise((r, n) => {
      const C = [u.START, R[s]];
      this.promise.push(C.join("_"), r, n);
      let S = {};
      this.single ? (S = {
        uid: e,
        com: this.port.single,
        heard_zuo: s === o.LEFT,
        shuangshou: this.single === !0
      }, C.pop()) : S = { uid: e }, this.socket.sendMessage({
        data: `${C.join("_")}:${JSON.stringify(S)}`
      });
    });
    return a.then(() => {
      this.waiting[s] = this.options.waittime, this.checkTimeout(s);
    }), a;
  }
  /**
   * 开启左手脉诊仪，仅双手模式支持
   * @param uid 用户ID
   */
  async startLeft(e) {
    return await this.checkSupportModel(), await this.start(e, o.LEFT);
  }
  /**
   * 开启右手脉诊仪，仅双手模式支持
   * @param uid 用户ID
   */
  async startRight(e) {
    return await this.checkSupportModel(), await this.start(e, o.RIGHT);
  }
  /**
   * 停止脉诊仪
   * @param pos 脉诊仪位置
   */
  async stop(e) {
    await this.checkServerConnect(), await this.checkConnect(e);
    const t = this.getPosition(this.single ? this.position : e);
    return this.waiting[t] = null, new Promise((s, a) => {
      const r = [u.STOP, R[t]];
      this.promise.push(r.join("_"), s, a), this.single && r.pop(), this.socket.sendMessage({ data: r.join("_") });
    });
  }
  /**
   * 停止左手脉诊仪，仅双手模式支持
   */
  async stopLeft() {
    return await this.checkSupportModel(), await this.stop(o.LEFT);
  }
  /**
   * 停止右手脉诊仪，仅双手模式支持
   */
  async stopRight() {
    return await this.checkSupportModel(), await this.stop(o.RIGHT);
  }
  /**
   * 注册脉诊仪脉波流水图数据
   * @param pos 脉诊仪位置
   */
  async startData(e) {
    await this.checkServerConnect();
    const t = this.getPosition(this.single ? this.position : e), s = new Promise((a, r) => {
      const n = [u.DATA, R[t]];
      this.promise.push(n.join("_"), a, r), this.single && n.pop(), this.socket.sendMessage({ data: `${n.join("_")}:${T.START}` });
    });
    return s.then(() => {
      this.emit("start-data", { pos: t });
    }).catch(() => {
    }), s;
  }
  /**
   * 注册左手脉诊仪脉波流水图数据，仅双手模式支持
   */
  async startDataLeft() {
    return await this.checkSupportModel(), await this.startData(o.LEFT);
  }
  /**
   * 注册右手脉诊仪脉波流水图数据，仅双手模式支持
   */
  async startDataRight() {
    return await this.checkSupportModel(), await this.startData(o.RIGHT);
  }
  /**
   * 取消脉诊仪脉波流水图数据
   * @param pos 脉诊仪位置
   */
  async stopData(e) {
    await this.checkServerConnect();
    const t = this.getPosition(this.single ? this.position : e), s = new Promise((a, r) => {
      const n = [u.DATA, R[t]];
      this.promise.push([u.STOP_DATA, R[t]].join("_"), a, r), this.single && n.pop(), this.socket.sendMessage({ data: `${n.join("_")}:${T.END}` });
    });
    return s.then(() => {
      this.emit("stop-data", { pos: t });
    }).catch(() => {
    }), s;
  }
  /**
   * 取消左手脉诊仪脉波流水图数据，仅双手模式支持
   */
  async stopDataLeft() {
    return await this.checkSupportModel(), await this.stopData(o.LEFT);
  }
  /**
   * 取消右手脉诊仪脉波流水图数据，仅双手模式支持
   */
  async stopDataRight() {
    return await this.checkSupportModel(), await this.stopData(o.RIGHT);
  }
  /**
   * 获取脉诊报告
   * @param pos 脉诊仪位置
   */
  async getReport(e) {
    await this.checkServerConnect(), await this.checkConnect(e);
    const t = this.getPosition(this.single ? this.position : e);
    return new Promise((s, a) => {
      const r = [u.GET_REPORT, R[t]];
      this.promise.push(r.join("_"), s, a), this.single && r.pop(), this.socket.sendMessage({ data: r.join("_") });
    });
  }
  /**
   * 获取左手脉诊报告，仅双手模式支持
   */
  async getReportLeft() {
    return await this.checkSupportModel(), await this.getReport(o.LEFT);
  }
  /**
   * 获取右手脉诊报告，仅双手模式支持
   */
  async getReportRight() {
    return await this.checkSupportModel(), await this.getReport(o.RIGHT);
  }
  /**
   * 获取主机COM口列表
   * @param wait 是否等待服务连接后
   */
  async getComPortList(e = !1) {
    return await this.checkServerConnect(e), new Promise((t, s) => {
      this.promise.push(u.GET_COM, t, s), this.socket.sendMessage({ data: u.GET_COM });
    });
  }
  /**
   * 检测主机COM口是否正常连接脉诊仪设备
   * @param params 校验参数
   */
  async checkComPort(e) {
    return await this.checkServerConnect(), new Promise((t, s) => {
      this.socket.sendMessage({ data: `${u.CHECK_COM}:${Z(e)}` }), this.promise.push(u.CHECK_COM, t, s);
    });
  }
  /**
   * 监听事件
   */
  on(...e) {
    super.on.call(this, ...e);
  }
  /**
   * 销毁实例相关数据
   */
  destroy() {
    var e, t, s, a, r;
    super.destroy(), this.checkSingleMode() ? (e = this.socket) == null || e.sendMessage({ data: `${u.DATA}:${T.END}` }) : ((t = this.socket) == null || t.sendMessage({ data: `${c.DATA_LEFT}:${T.END}` }), (s = this.socket) == null || s.sendMessage({ data: `${c.DATA_RIGHT}:${T.END}` })), (a = this.socket) == null || a.destroy(), (r = this.promise) == null || r.destroy(), this.socket = null, this.promise = null;
  }
}
P(m, "EVENT", Ve);
P(m, "MSG", E);
P(m, "name", "PulseDevice");
var et = Object.defineProperty, tt = (i, e, t) => e in i ? et(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, J = (i, e, t) => (tt(i, typeof e != "symbol" ? e + "" : e, t), t);
class he extends v {
  constructor(e) {
    super(Object.assign({}, e)), J(this, "device", null), J(this, "store", null), J(this, "dataCallback", null);
    const { store: t, ...s } = this.options;
    this.device = m.create(s), this.store = x.create({
      ...t,
      prefix: `${(t == null ? void 0 : t.prefix) || ""}_pulse`,
      data: {
        left: "",
        right: ""
      }
    });
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 启动设备
   */
  async start({
    params: e,
    data: t,
    complete: s,
    success: a,
    fail: r
  } = {}) {
    if (this.options.init && await this.device.initAuth(), this.device.checkSingleMode())
      await this.device.start(e == null ? void 0 : e.uid), this.device.startData();
    else {
      await this.device.startLeft(e == null ? void 0 : e.uid);
      try {
        await this.device.startRight(e == null ? void 0 : e.uid);
      } catch (n) {
        return this.device.stopLeft(), this.device.stopDataLeft(), Promise.reject(n);
      }
      this.device.startDataLeft(), this.device.startDataRight();
    }
    return this.device.on(m.EVENT.DATA, this.dataCallback = t), this.device.once(m.EVENT.END, (n) => {
      var C, S, p, f;
      if (((C = n.left) == null ? void 0 : C.code) > 0)
        r && r(h({ message: n.left.message, data: { pos: "left" }, code: n.left.code }));
      else if (((S = n.right) == null ? void 0 : S.code) > 0)
        r && r(h({ message: n.right.message, data: { pos: "right" }, code: n.right.code }));
      else {
        const O = {
          left: "",
          right: ""
        };
        (p = n.left) != null && p.data && (this.store.left = O.left = n.left.data), (f = n.right) != null && f.data && (this.store.right = O.right = n.right.data), a && a(l({ data: O }));
      }
      s && s(n), this.stopData();
    }), Promise.resolve(l({ message: m.MSG.START_SUCCESS }));
  }
  /**
   * 停止设备
   */
  async stop() {
    return await this.stopData(), this.device.checkSingleMode() ? await this.device.stop() : await Promise.all([this.device.stopLeft(), this.device.stopRight()]), Promise.resolve(l({ message: m.MSG.STOP_SUCCESS }));
  }
  /**
   * 停止发送数据
   */
  async stopData() {
    try {
      this.device.off(m.EVENT.DATA, this.dataCallback), this.device.checkSingleMode() ? await this.device.stopData() : await Promise.all([this.device.stopDataLeft(), this.device.stopDataRight()]);
    } catch {
    }
    return Promise.resolve(l({ message: m.MSG.STOP_DATA_SUCCESS }));
  }
  /**
   * 获取设备COM口列表
   */
  async getComPortList() {
    this.device.checkSingleMode() || await Promise.all([this.device.disconnectLeft(), this.device.disconnectRight()]);
    const t = (await this.device.getComPortList()).data.map((r) => this.device.checkComPort(r).then(({ data: n }) => ({ value: r, label: n.deviceId })).catch(() => ({ value: r, label: "" }))), a = (await Promise.all(t)).filter((r) => !!r.label);
    return a.length ? Promise.resolve(l({ data: a })) : Promise.reject(h({ message: m.MSG.GET_COM_FAIL }));
  }
  /**
   * 销毁实例
   */
  destroy() {
    super.destroy(), this.device.destroy(), this.device = null;
  }
}
J(he, "name", "PulseEngine");
var st = Object.defineProperty, it = (i, e, t) => e in i ? st(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t, ie = (i, e, t) => (it(i, typeof e != "symbol" ? e + "" : e, t), t);
class le extends v {
  constructor(e) {
    super(Object.assign({}, e)), ie(this, "camera", null), ie(this, "store", null);
    const { store: t, ...s } = this.options;
    this.camera = z.create(s), this.store = x.create({
      ...t,
      prefix: `${(t == null ? void 0 : t.prefix) || ""}_tongue`,
      data: {
        upper: "",
        under: ""
      }
    });
  }
  static create(e) {
    return super.create(e);
  }
  /**
   * 开始拍照
   * @param params 参数
   */
  async start(e) {
    const t = await this.camera.screenshot(), s = e != null && e.pos ? e.pos : "upper";
    return this.store[s] = t.data, t;
  }
  destroy() {
    super.destroy(), this.camera.destroy(), this.camera = null;
  }
}
ie(le, "name", "TongueEngine");
class at extends oe {
  constructor(t) {
    const { http: s, camera: a, face: r, tongue: n, pulse: C, store: S } = t || {};
    super();
    B(this, "http", null);
    B(this, "face", null);
    B(this, "pulse", null);
    B(this, "tongue", null);
    this.http = new Ne(Object.assign({ baseUrl: "http://127.0.0.1:9999/api" }, s)), this.face = Te.create(Object.assign({}, a, r, { store: Object.assign({}, S, r == null ? void 0 : r.store) })), this.tongue = le.create(
      Object.assign({}, a, n, { store: Object.assign({}, S, n == null ? void 0 : n.store) })
    ), this.pulse = he.create(Object.assign({}, C, { store: Object.assign({}, S, C == null ? void 0 : C.store) }));
  }
  static create(t) {
    return super.create(t);
  }
  /**
   * 舌/面检查
   * @param params 参数
   */
  async checkTongueFace(t) {
    const { front: s } = this.face.store, { upper: a, under: r } = this.tongue.store, n = Object.assign({ faceImg: s, tongueImg: a, underTongueImg: r }, t);
    return await this.http.post("/constitution/tongueFace/check", n);
  }
  /**
   * 报告分析
   * @param params 参数
   */
  async reportAnalysis(t) {
    const { front: s } = this.face.store, { upper: a, under: r } = this.tongue.store;
    let n = this.pulse.store;
    const C = Object.assign(
      {
        faceImg: s,
        tongueImg: a,
        underTongueImg: r
      },
      t
    );
    t.pulseData && (n = JSON.parse(t.pulseData));
    const { left: S, right: p } = n, f = (g) => new Promise((A, K) => {
      if (g) {
        const b = JSON.parse(g);
        if (b.url) {
          const [, V] = b.url.split("?mid="), { algorithm: M } = b;
          this.http.get(`http://127.0.0.1:9003/getCombinedMai?combinedId=${V}`).then((L) => {
            A(Object.assign({ algorithm: M }, L.data));
          }).catch((L) => {
            const { data: w, status_code: N, msg: G } = L.data;
            parseInt(N) === 0 ? w(Object.assign({ algorithm: M }, w)) : K(h({ message: G }));
          });
        } else
          A(b);
      } else
        A({});
    }), O = [f(S), f(p)], [$, F] = await Promise.all(O);
    return C.pulseData = JSON.stringify({
      left: $,
      right: F
    }), await this.http.post("/constitution/analysis", C);
  }
  destroy() {
    super.destroy(), this.face.destroy(), this.pulse.destroy(), this.tongue.destroy(), this.http.destroy(), this.face = null, this.pulse = null, this.tongue = null, this.http = null;
  }
}
B(at, "name", "Engine");
const ut = "0.4.19";
export {
  at as Engine,
  v as Plugin,
  ut as version
};
//# sourceMappingURL=index.js.map
